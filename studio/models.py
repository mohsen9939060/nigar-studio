import hashlib
import json

from django.db import models

from . import jsonsafe


def asset_path(instance, filename):
    ext = (filename.rsplit(".", 1)[-1] if "." in filename else "bin").lower()[:8]
    ext = "".join(c for c in ext if c.isalnum()) or "bin"
    return f"assets/{instance.sha256[:2]}/{instance.sha256}.{ext}"


class Project(models.Model):
    """A whole video/presentation: scenes, theme, format, audio — everything as JSON (data)."""
    title = models.CharField(max_length=200, default="")
    data = models.TextField(default="{}")
    thumb = models.TextField(blank=True)               # small data:image/jpeg
    duration = models.FloatField(default=0)            # seconds, for the list
    scenes_count = models.PositiveSmallIntegerField(default=0)
    lang = models.CharField(max_length=4, default="fa")
    starred = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-starred", "-updated_at"]

    def __str__(self):
        return self.title or f"#{self.pk}"

    def payload(self):
        try:
            return jsonsafe.loads(self.data or "{}")
        except ValueError:
            return {}


class ProjectVersion(models.Model):
    """History snapshot (automatic every ~8 minutes of work, or manual)."""
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="versions")
    data = models.TextField()
    title = models.CharField(max_length=200, default="")
    note = models.CharField(max_length=200, blank=True)
    auto = models.BooleanField(default=True)
    scenes_count = models.PositiveSmallIntegerField(default=0)
    duration = models.FloatField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class Asset(models.Model):
    """An uploaded or generated file (image / audio / video / font). Stored once per content hash."""
    KINDS = [("image", "image"), ("audio", "audio"), ("video", "video"), ("font", "font")]
    project = models.ForeignKey(Project, null=True, blank=True, on_delete=models.SET_NULL, related_name="assets")
    name = models.CharField(max_length=200)
    kind = models.CharField(max_length=8, choices=KINDS, default="image")
    mime = models.CharField(max_length=100, default="application/octet-stream")
    size = models.PositiveIntegerField(default=0)
    sha256 = models.CharField(max_length=64, db_index=True, default="")
    file = models.FileField(upload_to=asset_path, max_length=300)
    width = models.PositiveIntegerField(default=0)
    height = models.PositiveIntegerField(default=0)
    duration = models.FloatField(default=0)
    source = models.CharField(max_length=16, default="upload")   # upload | mic | tts
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name

    @staticmethod
    def digest(chunks):
        h = hashlib.sha256()
        for c in chunks:
            h.update(c)
        return h.hexdigest()
