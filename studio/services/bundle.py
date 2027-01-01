"""
.nigar bundle: a zip with project.json + every asset used by the project.
Lets you move a project between machines, back it up, or share it.
"""
import hashlib
import io
import json
import math
import mimetypes
import zipfile
import zlib
from contextlib import contextmanager

from django.core.files.base import ContentFile
from django.db import transaction

from ..jsonsafe import finite
from ..models import Asset

MAGIC = "nigar-studio-bundle"
MAX_JSON_BYTES = 24 * 1024 * 1024
# The only content types an asset may be stored or served as (never text/html and friends).
MIMES = {
    "image": ("image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/avif"),
    "audio": ("audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave", "audio/ogg", "audio/webm", "audio/mp4",
              "audio/aac", "audio/x-m4a", "audio/m4a", "audio/flac", "video/webm", "video/mp4", "application/ogg"),
    "video": ("video/mp4", "video/webm", "video/quicktime", "video/ogg", "video/x-m4v"),
    "font": ("font/woff2", "font/woff", "font/ttf", "font/otf", "application/font-woff", "application/octet-stream"),
}


def safe_mime(kind, mime):
    return mime if mime in MIMES.get(kind, ()) else "application/octet-stream"


# Every key of the project JSON that holds an asset id. A new asset field in the engine must be added here
# (a test compares this list with the engine's field definitions).
ASSET_KEYS = ("asset", "asset2", "bgAsset")


def _asset_refs(node):
    """
    Yield (dict, key) for every file reference: an int stored under one of ASSET_KEYS.
    Iterative, so rows saved before the depth limit cannot overflow the stack.
    """
    stack = [node]
    while stack:
        node = stack.pop()
        if isinstance(node, dict):
            for key in ASSET_KEYS:
                v = node.get(key)
                if isinstance(v, int) and not isinstance(v, bool):
                    yield node, key
            stack.extend(node.values())
        elif isinstance(node, list):
            stack.extend(node)


def asset_ids(data):
    return {d[key] for d, key in _asset_refs(data)}


def remap(data, mapping):
    for d, key in _asset_refs(data):
        d[key] = mapping.get(d[key])
    return data


def build(project):
    data = project.payload()
    ids = asset_ids(data)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        manifest = []
        for a in Asset.objects.filter(pk__in=ids):
            try:
                with a.file.open("rb") as fh:
                    blob = fh.read()
            except (FileNotFoundError, ValueError):
                continue
            ext = (a.file.name.rsplit(".", 1)[-1] if "." in a.file.name else "bin")
            z.writestr(f"assets/{a.pk}.{ext}", blob)
            manifest.append({"id": a.pk, "name": a.name, "kind": a.kind, "mime": a.mime, "ext": ext, "width": a.width,
                             "height": a.height, "duration": finite(a.duration), "source": a.source})
        z.writestr("project.json", json.dumps({"magic": MAGIC, "version": 1, "title": project.title, "data": data,
                                               "assets": manifest}, ensure_ascii=False))
    return buf.getvalue()


@contextmanager
def all_or_nothing():
    """
    Run an import as one unit. Yields a list that store() fills with the files it writes;
    on any error the database rolls back and those files are removed from disk.
    """
    created = []
    try:
        with transaction.atomic():
            yield created
    except BaseException:
        for storage, name in created:
            storage.delete(name)
        raise


def read(blob, max_bytes, created):
    """Return (title, data, mapping old_id→new asset id) after importing the files. Raises ValueError on bad input."""
    try:
        z = zipfile.ZipFile(io.BytesIO(blob))
        if z.getinfo("project.json").file_size > MAX_JSON_BYTES:      # check the declared size BEFORE inflating (zip-bomb guard)
            raise ValueError("too large")
        meta = json.loads(z.read("project.json").decode("utf-8"))
    except (zipfile.BadZipFile, zlib.error, KeyError, ValueError, RecursionError):
        raise ValueError("not a nigar bundle")
    if not (isinstance(meta, dict) and meta.get("magic") == MAGIC and isinstance(meta.get("data"), dict)
            and isinstance(meta.get("assets", []), list)):
        raise ValueError("not a nigar bundle")
    mapping = {}
    total = 0
    for m in meta.get("assets", []):
        try:
            name = f"assets/{int(m['id'])}.{m.get('ext', 'bin')}"
            info = z.getinfo(name)
        except (KeyError, ValueError, TypeError):
            continue
        total += info.file_size
        if total > max_bytes:
            raise ValueError("too large")
        try:
            raw = z.read(name)
        except (zipfile.BadZipFile, zlib.error):
            raise ValueError("not a nigar bundle")
        kind = m.get("kind") if m.get("kind") in ("image", "audio", "video", "font") else "image"
        try:
            mapping[int(m["id"])] = store(raw, str(m.get("name", "file"))[:200], kind, m.get("mime") or mimetypes.guess_type(name)[0] or "application/octet-stream",
                                          m.get("width", 0), m.get("height", 0), m.get("duration", 0), m.get("source", "upload"), created)
        except (TypeError, OverflowError):  # non-numeric or infinite width/height/duration
            raise ValueError("not a nigar bundle")
    return str(meta.get("title", ""))[:200], meta["data"], {k: a.pk for k, a in mapping.items()}


def store(raw, name, kind, mime, width=0, height=0, duration=0, source="upload", created=None):
    sha = hashlib.sha256(raw).hexdigest()
    hit = Asset.objects.filter(sha256=sha, kind=kind).first()
    if hit:
        return hit
    # NaN breaks the insert and Infinity would be stored, then make the asset list invalid JSON.
    if not all(math.isfinite(float(v or 0)) for v in (width, height, duration)):
        raise ValueError("not a nigar bundle")
    a = Asset(name=name, kind=kind, mime=safe_mime(kind, mime), size=len(raw), sha256=sha, source=source if source in ("upload", "mic", "tts") else "upload",
              width=max(0, int(width or 0)), height=max(0, int(height or 0)), duration=float(duration or 0))
    a.file.save(name or "file", ContentFile(raw), save=False)
    try:
        a.save()
    except Exception:  # the database refused the row: do not leave its file behind
        a.file.delete(save=False)
        raise
    if created is not None:
        created.append((a.file.storage, a.file.name))
    return a
