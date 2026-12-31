from django.contrib import admin

from .models import Asset, Project, ProjectVersion


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "scenes_count", "duration", "updated_at")
    search_fields = ("title",)


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ("name", "kind", "size", "source", "created_at")
    list_filter = ("kind", "source")


admin.site.register(ProjectVersion)
