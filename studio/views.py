import hashlib
import json
import platform
import tempfile
from datetime import timedelta
from pathlib import Path

import django
from django.conf import settings
from django.db import connection
from django.db.models import Count, Sum
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .engine import scripts as engine_scripts
from .jsonsafe import MAX_DEPTH, finite, too_deep
from .logsafe import tail
from .models import Asset, Project, ProjectVersion
from .services import ai as aisvc
from .services import backup as backupsvc
from .services import bundle as bundlesvc
from .services import tts as ttssvc

MAX_PROJECT_BYTES = settings.STUDIO_MAX_PROJECT_MB * 1024 * 1024
MAX_ASSET_BYTES = settings.STUDIO_MAX_UPLOAD_MB * 1024 * 1024
MIMES = bundlesvc.MIMES
AUTO_VERSION_EVERY = timedelta(minutes=8)
KEEP_AUTO_VERSIONS = 40


def body(request):
    try:
        d = json.loads(request.body.decode("utf-8") or "{}")
    except (ValueError, UnicodeDecodeError, RecursionError):
        raise ValueError("bad json")
    if not isinstance(d, dict) or too_deep(d, MAX_DEPTH + 1):  # +1: the envelope around "data"
        raise ValueError("bad json")
    return d


def fnum(v, default=0.0):
    """Tolerant float: bad input becomes the default instead of a 500."""
    try:
        x = float(v if v not in (None, "") else default)
    except (TypeError, ValueError):
        return default
    return x if x == x and abs(x) != float("inf") else default


def bad(msg="bad data", status=400):
    return JsonResponse({"ok": False, "error": msg}, status=status)


def clean_data(raw):
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except RecursionError:
            raise ValueError("bad data")
    if not isinstance(raw, dict) or not isinstance(raw.get("scenes", []), list):
        raise ValueError("data must be an object with scenes")
    if too_deep(raw):
        raise ValueError("data is nested too deeply")
    # NaN/Infinity are not valid JSON: the browser could not read the project back.
    s = json.dumps(raw, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    if len(s.encode("utf-8")) > MAX_PROJECT_BYTES:
        raise ValueError("too large")
    return raw, s


def row(p, full=False):
    d = {"id": p.pk, "title": p.title, "thumb": p.thumb, "duration": finite(p.duration), "scenes": p.scenes_count, "lang": p.lang,
         "starred": p.starred, "updated": p.updated_at.isoformat(), "created": p.created_at.isoformat()}
    if full:
        d["data"] = p.payload()
    return d


# ------------------------------------------------------------------ pages
def home(request):
    return render(request, "studio/home.html", {"engine_js": engine_scripts("home")})


EDITOR_JS = ["a11y", "store", "stage", "form", "inspector", "scenelist", "timeline_ui", "canvasedit", "dialogs", "present", "narrate", "boot"]


def editor(request, pk):
    p = get_object_or_404(Project, pk=pk)
    js = engine_scripts() + [f"studio/js/editor/{n}.js" for n in EDITOR_JS]
    return render(request, "studio/editor.html", {"p": p, "js": js})


def diagnostics(request):
    # Only fixed, harmless facts: no environment values, no secrets, no project content.
    info = {"version": settings.STUDIO_VERSION, "python": platform.python_version(), "django": django.get_version(),
            "os": f"{platform.system()} {platform.release()}", "database": connection.vendor, "log": tail(settings.LOG_FILE)}
    return render(request, "studio/diagnostics.html", {"info": info})


def guide(request):
    f = Path(__file__).resolve().parent / "static" / "studio" / "guide" / "guide.html"
    if not f.exists():
        raise Http404()
    return FileResponse(open(f, "rb"), content_type="text/html; charset=utf-8")


@require_GET
def healthz(request):
    return JsonResponse({"ok": True, "version": settings.STUDIO_VERSION})


# ------------------------------------------------------------------ projects
@require_http_methods(["GET", "POST"])
def api_projects(request):
    if request.method == "GET":
        return JsonResponse({"projects": [row(p) for p in Project.objects.all()[:500]]})
    try:
        b = body(request)
        data, s = clean_data(b.get("data", {"scenes": []}))
    except (ValueError, UnicodeDecodeError):
        return bad()
    p = Project.objects.create(title=str(b.get("title", ""))[:200], data=s, lang=str(data.get("lang", "fa"))[:4],
                               duration=max(0.0, fnum(b.get("duration"))), scenes_count=len(data.get("scenes", [])),
                               thumb=_thumb(b.get("thumb")))
    return JsonResponse({"ok": True, **row(p)})


def _thumb(v):
    return v if isinstance(v, str) and v.startswith("data:image/") and len(v) < 200_000 else ""


def _count_scenes(raw):
    try:
        sc = json.loads(raw or "{}").get("scenes", [])
        return len(sc) if isinstance(sc, list) else 0
    except (ValueError, AttributeError):
        return 0


# The id breaks ties: a coarse clock can give consecutive saves the same created_at.
NEWEST_FIRST = ("-created_at", "-pk")


def _snapshot(p, auto=True, note=""):
    ProjectVersion.objects.create(project=p, data=p.data, title=p.title, auto=auto, note=note[:200],
                                  scenes_count=p.scenes_count, duration=p.duration)
    if auto:
        _prune_auto(p)


def _prune_auto(p):
    """Delete the oldest automatic versions beyond the limit. Manual versions are never touched."""
    ids = list(ProjectVersion.objects.filter(project=p, auto=True).order_by(*NEWEST_FIRST).values_list("pk", flat=True)[KEEP_AUTO_VERSIONS:])
    if ids:
        ProjectVersion.objects.filter(pk__in=ids).delete()


@require_http_methods(["GET", "PUT", "PATCH", "DELETE", "POST"])
def api_project(request, pk):
    p = get_object_or_404(Project, pk=pk)
    if request.method == "GET":
        return JsonResponse(row(p, full=True))
    if request.method == "DELETE":
        p.delete()
        return JsonResponse({"ok": True})
    if request.method == "POST":   # duplicate
        q = Project.objects.create(title=(p.title + " ·")[:200], data=p.data, thumb=p.thumb, duration=p.duration,
                                   scenes_count=p.scenes_count, lang=p.lang)
        return JsonResponse({"ok": True, **row(q)})
    try:
        b = body(request)
        before, before_n, before_dur = p.data, p.scenes_count, p.duration
        # optimistic concurrency: the client sends the `updated` stamp it last saw; a mismatch means another tab saved meanwhile
        base = b.get("base")
        if "data" in b and base and not b.get("force") and p.updated_at.isoformat() != base:
            return JsonResponse({"ok": False, "error": "conflict", "updated": p.updated_at.isoformat()}, status=409)
        if "data" in b:
            data, s = clean_data(b["data"])
            p.data, p.scenes_count, p.lang = s, len(data.get("scenes", [])), str(data.get("lang", p.lang))[:4]
        if "title" in b:
            p.title = str(b["title"])[:200]
        if "starred" in b:
            p.starred = bool(b["starred"])
        if _thumb(b.get("thumb")):
            p.thumb = b["thumb"]
        if "duration" in b:
            p.duration = max(0.0, fnum(b["duration"]))
    except (ValueError, UnicodeDecodeError, TypeError):
        return bad()
    # automatic history: snapshot of the *previous* state at most every few minutes
    if "data" in b and before != p.data and before not in ("", "{}"):
        last = p.versions.filter(auto=True).order_by(*NEWEST_FIRST).first()
        if not last or timezone.now() - last.created_at > AUTO_VERSION_EVERY:
            ProjectVersion.objects.create(project=p, data=before, title=p.title, auto=True, scenes_count=before_n, duration=before_dur)
            _prune_auto(p)
    p.save()
    return JsonResponse({"ok": True, "updated": p.updated_at.isoformat()})


@require_http_methods(["GET", "POST"])
def api_versions(request, pk):
    p = get_object_or_404(Project, pk=pk)
    if request.method == "POST":
        try:
            note = str(body(request).get("note", ""))
        except ValueError:
            note = ""
        _snapshot(p, auto=False, note=note)
    vs = []
    for v in p.versions.order_by(*NEWEST_FIRST)[:80]:
        if not v.scenes_count:      # old rows: count once, store it, never parse again
            v.scenes_count = _count_scenes(v.data)
            if v.scenes_count:
                v.save(update_fields=["scenes_count"])
        vs.append({"id": v.pk, "auto": v.auto, "note": v.note, "title": v.title, "scenes": v.scenes_count, "created": v.created_at.isoformat()})
    return JsonResponse({"versions": vs})


@require_POST
def api_version_restore(request, pk, vid):
    p = get_object_or_404(Project, pk=pk)
    v = get_object_or_404(ProjectVersion, pk=vid, project=p)
    _snapshot(p, auto=False, note="before restore")
    p.data, p.title = v.data, v.title or p.title
    p.scenes_count = v.scenes_count or _count_scenes(v.data)
    p.save()
    return JsonResponse({"ok": True, **row(p, full=True)})


@require_GET
def api_bundle(request, pk):
    p = get_object_or_404(Project, pk=pk)
    r = HttpResponse(bundlesvc.build(p), content_type="application/zip")
    name = "".join(c if c.isalnum() or c in "-_" else "-" for c in (p.title or f"project-{p.pk}"))[:60] or f"project-{p.pk}"
    r["Content-Disposition"] = f'attachment; filename="{name}.nigar"; filename*=UTF-8\'\'{name}.nigar'
    return r


@require_POST
def api_import(request):
    f = request.FILES.get("file")
    if not f or f.size > MAX_ASSET_BYTES * 4:
        return bad("no file")
    try:
        with bundlesvc.all_or_nothing() as created:
            title, data, mapping = bundlesvc.read(f.read(), MAX_ASSET_BYTES * 4, created)
            bundlesvc.remap(data, mapping)
            data, s = clean_data(data)
            p = Project.objects.create(title=title, data=s, lang=str(data.get("lang", "fa"))[:4],
                                       scenes_count=len(data.get("scenes", [])))
    except ValueError as e:
        return bad(str(e))
    except (RecursionError, OverflowError):  # absurdly deep nesting or huge numbers in a crafted bundle
        return bad("not a nigar bundle")
    return JsonResponse({"ok": True, **row(p)})


# ------------------------------------------------------------------ full backup
@require_GET
def api_backup(request):
    tmp = tempfile.TemporaryFile()  # disk, not memory; removed when the response closes it
    backupsvc.write(tmp)
    tmp.seek(0)
    name = f"nigar-backup-{timezone.localtime():%Y%m%d-%H%M}.zip"
    return FileResponse(tmp, as_attachment=True, filename=name, content_type="application/zip")


@require_POST
def api_backup_restore(request):
    f = request.FILES.get("file")
    if not f:
        return bad("no file")
    try:
        counts = backupsvc.restore(f, MIMES, MAX_ASSET_BYTES * 4)
    except ValueError as e:
        return bad(str(e))
    return JsonResponse({"ok": True, **counts})


# ------------------------------------------------------------------ assets
def asset_row(a):
    return {"id": a.pk, "name": a.name, "kind": a.kind, "mime": a.mime, "size": a.size, "url": f"/asset/{a.pk}/",
            "w": a.width, "h": a.height, "dur": finite(a.duration), "source": a.source, "created": a.created_at.isoformat()}


@require_http_methods(["GET", "POST"])
def api_assets(request):
    if request.method == "GET":
        qs = Asset.objects.all()
        if request.GET.get("kind") in MIMES:
            qs = qs.filter(kind=request.GET["kind"])
        return JsonResponse({"assets": [asset_row(a) for a in qs[:400]]})
    f = request.FILES.get("file")
    kind = request.POST.get("kind", "image")
    if not f or kind not in MIMES:
        return bad("no file")
    if f.size > MAX_ASSET_BYTES:
        return bad("too large", 413)
    mime = (f.content_type or "application/octet-stream").split(";")[0].strip().lower()
    if mime not in MIMES[kind]:
        return bad("type", 415)
    h = hashlib.sha256()
    for c in f.chunks():
        h.update(c)
    sha = h.hexdigest()
    hit = Asset.objects.filter(sha256=sha, kind=kind).first()
    if hit:
        return JsonResponse({"ok": True, "dedup": True, **asset_row(hit)})

    def num(k, cast=int):
        return max(0, min(cast(fnum(request.POST.get(k))), 100000 if cast is int else 86400))
    f.seek(0)
    a = Asset(name=(request.POST.get("name") or f.name or "file")[:200], kind=kind, mime=mime, size=f.size, sha256=sha,
              width=num("w"), height=num("h"), duration=num("dur", float),
              source=request.POST.get("source") if request.POST.get("source") in ("upload", "mic", "tts") else "upload")
    a.file.save(a.name, f, save=False)
    a.save()
    return JsonResponse({"ok": True, **asset_row(a)})


@require_GET
def asset_file(request, pk):
    a = get_object_or_404(Asset, pk=pk)
    try:
        resp = FileResponse(a.file.open("rb"), content_type=bundlesvc.safe_mime(a.kind, a.mime))
    except (FileNotFoundError, ValueError):
        raise Http404()
    resp["Cache-Control"] = "private, max-age=86400"
    resp["X-Content-Type-Options"] = "nosniff"
    if a.mime == "image/svg+xml":
        resp["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; sandbox"
    return resp


def _uses(text, asset_id):
    try:
        return any(f'"{k}"' in text for k in bundlesvc.ASSET_KEYS) and asset_id in bundlesvc.asset_ids(json.loads(text))
    except (ValueError, RecursionError):
        return False


def _asset_users(asset_id):
    """Titles of projects using the asset now, and of projects where only a saved version still does."""
    current, history = [], []
    for p in Project.objects.all().iterator():
        if _uses(p.data, asset_id):
            current.append(p.title or f"#{p.pk}")
        elif any(_uses(v.data, asset_id) for v in p.versions.all().iterator()):
            history.append(p.title or f"#{p.pk}")
    return current, history


@require_http_methods(["PATCH", "DELETE"])
def api_asset(request, pk):
    a = get_object_or_404(Asset, pk=pk)
    if request.method == "DELETE":
        if request.GET.get("force") != "1":
            current, history = _asset_users(a.pk)
            if current or history:
                return JsonResponse({"error": "in_use", "projects": current, "history": history}, status=409)
        a.file.delete(save=False)
        a.delete()
        return JsonResponse({"ok": True})
    try:
        a.name = str(body(request).get("name", a.name))[:200]
    except ValueError:
        return bad()
    a.save(update_fields=["name"])
    return JsonResponse({"ok": True, **asset_row(a)})


@require_GET
def api_stats(request):
    agg = Asset.objects.aggregate(n=Count("id"), size=Sum("size"))
    return JsonResponse({"projects": Project.objects.count(), "assets": agg["n"] or 0, "bytes": agg["size"] or 0,
                         "ai": aisvc.configured(), "tts": ttssvc.available(), "version": settings.STUDIO_VERSION})


# ------------------------------------------------------------------ AI & voices
@require_GET
def api_ai_status(request):
    return JsonResponse({"ai": aisvc.configured(), "provider": aisvc.provider(), "tts": ttssvc.available(),
                         "voices": {k: [{"id": i, "name": n} for i, n in v] for k, v in ttssvc.VOICES.items()}})


@require_POST
def api_ai_outline(request):
    try:
        b = body(request)
    except ValueError:
        return bad()
    if not str(b.get("topic", "")).strip() and not str(b.get("notes", "")).strip():
        return bad("topic")
    lang = b.get("lang") if b.get("lang") in ("fa", "ku", "en") else "fa"
    r = aisvc.outline(b.get("topic", ""), lang, b.get("minutes", 3), b.get("audience", ""), b.get("style", ""), b.get("notes", ""), b.get("scenes"))
    return JsonResponse(r, status=200 if r.get("ok") else (503 if r.get("error") == "not_configured" else 502))


@require_POST
def api_tts(request):
    if not ttssvc.available():
        return bad("not_configured", 503)
    try:
        b = body(request)
        text, voice = str(b.get("text", "")).strip(), str(b.get("voice", ""))
        speed = float(b.get("speed", 1))
    except (ValueError, TypeError):
        return bad()
    allowed = {i for v in ttssvc.VOICES.values() for i, _ in v}
    if not text or voice not in allowed:
        return bad()
    try:
        audio = ttssvc.synth(text, voice, speed)
    except Exception:    # network or service problems
        return bad("tts_failed", 502)
    if not audio:
        return bad("tts_failed", 502)
    a = bundlesvc.store(audio, (text[:40] or "voice") + ".mp3", "audio", "audio/mpeg", source="tts")
    return JsonResponse({"ok": True, **asset_row(a)})
