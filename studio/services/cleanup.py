"""
Find media that nothing uses: asset rows that no project or saved version refers to, and files under
MEDIA_ROOT/assets/ that no asset row points to. Deleting is a separate, explicit step.
"""
import time
from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.utils import timezone

from .. import jsonsafe
from ..models import Asset, Project, ProjectVersion
from .bundle import asset_ids


class UnreadableData(Exception):
    """Stored project JSON cannot be read, so it is impossible to know which files it uses."""


def used_asset_ids():
    used = set()
    for model, label in ((Project, "project"), (ProjectVersion, "version")):
        for pk, data in model.objects.values_list("pk", "data").iterator():
            try:
                used |= asset_ids(jsonsafe.loads(data or "{}"))
            except (ValueError, RecursionError) as error:
                raise UnreadableData(f"{label} #{pk}") from error
    return used


def scan(min_age_days=1.0):
    """
    Return (unused asset rows, orphan file paths). Recent items are skipped: a file may be uploaded
    before the editor has saved the project that uses it.
    """
    age = timedelta(days=min_age_days)
    used = used_asset_ids()
    unused = [a for a in Asset.objects.filter(created_at__lte=timezone.now() - age).order_by("pk")
              if a.pk not in used]
    root = Path(settings.MEDIA_ROOT)
    known = {Path(name).as_posix() for name in Asset.objects.values_list("file", flat=True)}
    limit = time.time() - age.total_seconds()
    orphans = sorted(p for p in (root / "assets").rglob("*")
                     if p.is_file() and p.relative_to(root).as_posix() not in known and p.stat().st_mtime <= limit)
    return unused, orphans


def delete(unused, orphans):
    for asset in unused:
        name, storage = asset.file.name, asset.file.storage
        asset.delete()
        if name and not Asset.objects.filter(file=name).exists():
            storage.delete(name)
    for path in orphans:
        path.unlink(missing_ok=True)
