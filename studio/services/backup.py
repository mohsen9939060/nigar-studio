"""
Full backup: one zip holding every project, its version history and every asset.
Restoring only ADDS data; existing rows are never changed or deleted.
Layout: backup.json + assets/<old id>
"""
import json
import math
import zipfile
import zlib

from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_datetime

from ..models import Asset, Project, ProjectVersion
from . import bundle

MAGIC = "nigar-studio-backup"
FORMAT = 1
MAX_JSON_BYTES = 256 * 1024 * 1024
MAX_TOTAL_BYTES = 4 * 1024 * 1024 * 1024
ASSET_FIELDS = ("name", "kind", "mime", "width", "height", "duration", "source")


def write(fileobj):
    """Write the backup into a seekable binary file object, one asset at a time."""
    with zipfile.ZipFile(fileobj, "w", zipfile.ZIP_DEFLATED) as z:
        assets = []
        for a in Asset.objects.order_by("pk").iterator():
            try:
                with a.file.open("rb") as fh:
                    z.writestr(f"assets/{a.pk}", fh.read())
            except (FileNotFoundError, ValueError):
                continue  # the file is already gone from disk
            assets.append({"id": a.pk, "project": a.project_id, "created_at": a.created_at.isoformat(),
                           **{f: getattr(a, f) for f in ASSET_FIELDS}, "duration": _finite(a.duration)})
        projects = []
        for p in Project.objects.order_by("pk").iterator():
            projects.append({
                "id": p.pk, "title": p.title, "data": _load(p.data), "thumb": p.thumb, "duration": _finite(p.duration),
                "scenes_count": p.scenes_count, "lang": p.lang, "starred": p.starred,
                "created_at": p.created_at.isoformat(), "updated_at": p.updated_at.isoformat(),
                "versions": [{"data": _load(v.data), "title": v.title, "note": v.note, "auto": v.auto,
                              "scenes_count": v.scenes_count, "duration": _finite(v.duration),
                              "created_at": v.created_at.isoformat()} for v in p.versions.order_by("pk")],
            })
        z.writestr("backup.json", json.dumps({"magic": MAGIC, "format": FORMAT, "projects": projects,
                                              "assets": assets}, ensure_ascii=False))


def _loads(text):
    """Parse JSON, reading NaN/Infinity (stored by older versions) as null."""
    return json.loads(text, parse_constant=lambda _: None)


def _finite(x):
    return x if math.isfinite(x) else 0


def _load(text):
    try:
        return _loads(text or "{}")
    except ValueError:
        return {}


def _text(v, limit):
    return str(v or "")[:limit]


def _num(v):
    x = float(v or 0)
    if not math.isfinite(x):
        raise ValueError("bad number")
    return max(0.0, x)


def _count(v):
    return min(int(_num(v)), 32767)


def _date(v):
    d = parse_datetime(v) if isinstance(v, str) else None
    if d is None:
        return timezone.now()
    return timezone.make_aware(d) if timezone.is_naive(d) else d


def _dump(data, mapping):
    if not isinstance(data, dict):
        raise ValueError("bad data")
    bundle.remap(data, mapping)
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def restore(fileobj, mimes, max_asset_bytes):
    """Import a backup. All or nothing. Raises ValueError on bad input."""
    created_files = []
    try:
        with zipfile.ZipFile(fileobj) as z, transaction.atomic():
            if z.getinfo("backup.json").file_size > MAX_JSON_BYTES:  # zip-bomb guard: check before inflating
                raise ValueError("too large")
            meta = _loads(z.read("backup.json").decode("utf-8"))
            if meta.get("magic") != MAGIC or meta.get("format") != FORMAT:
                raise ValueError("not a backup")
            if sum(i.file_size for i in z.infolist()) > MAX_TOTAL_BYTES:
                raise ValueError("too large")
            return _import(z, meta, mimes, max_asset_bytes, created_files)
    except Exception as e:
        # The database rolls back by itself; files on disk must be removed by hand.
        for storage, name in created_files:
            storage.delete(name)
        if isinstance(e, (zipfile.BadZipFile, zlib.error, KeyError, TypeError, AttributeError,
                          ValueError, OverflowError, RecursionError)):
            raise ValueError("too large" if str(e) == "too large" else "not a backup")
        raise


def _import(z, meta, mimes, max_asset_bytes, created_files):
    mapping, owners, added = {}, [], 0
    for m in meta["assets"]:
        info = z.getinfo(f"assets/{int(m['id'])}")
        if info.file_size > max_asset_bytes:
            raise ValueError("too large")
        kind = m["kind"] if m["kind"] in mimes else "image"
        mime = m["mime"] if m["mime"] in mimes[kind] else "application/octet-stream"  # never serve text/html
        raw = z.read(info)
        last = Asset.objects.order_by("-pk").values_list("pk", flat=True).first() or 0
        a = bundle.store(raw, _text(m["name"], 200), kind, mime, m["width"], m["height"],
                         _num(m["duration"]), m["source"])
        if a.pk > last:
            created_files.append((a.file.storage, a.file.name))
            Asset.objects.filter(pk=a.pk).update(created_at=_date(m.get("created_at")))
            owners.append((a.pk, m.get("project")))
            added += 1
        elif not a.file.storage.exists(a.file.name):  # the row survived but the file was lost
            a.file.save(a.name or "file", bundle.ContentFile(raw), save=True)
            created_files.append((a.file.storage, a.file.name))
        mapping[int(m["id"])] = a.pk

    projects = {}
    for row in meta["projects"]:
        data = _dump(row["data"], mapping)
        thumb = row.get("thumb") or ""
        p = Project.objects.create(
            title=_text(row["title"], 200), data=data, lang=_text(row["lang"], 4),
            thumb=thumb if isinstance(thumb, str) and thumb.startswith("data:image/") else "",
            duration=_num(row["duration"]), scenes_count=_count(row["scenes_count"]), starred=row["starred"] is True)
        # update() skips auto_now, so the original dates survive
        Project.objects.filter(pk=p.pk).update(created_at=_date(row.get("created_at")),
                                               updated_at=_date(row.get("updated_at")))
        projects[row["id"]] = p.pk
        for v in row["versions"]:
            made = ProjectVersion.objects.create(
                project=p, data=_dump(v["data"], mapping), title=_text(v["title"], 200), note=_text(v["note"], 200),
                auto=v["auto"] is True, scenes_count=_count(v["scenes_count"]), duration=_num(v["duration"]))
            ProjectVersion.objects.filter(pk=made.pk).update(created_at=_date(v.get("created_at")))
    for pk, old in owners:
        if old in projects:
            Asset.objects.filter(pk=pk).update(project_id=projects[old])
    return {"projects": len(projects), "assets": added}
