from django.urls import path

from . import views as v

urlpatterns = [
    path("", v.home, name="home"),
    path("p/<int:pk>/", v.editor, name="editor"),
    path("guide/", v.guide, name="guide"),
    path("diagnostics/", v.diagnostics, name="diagnostics"),
    path("healthz", v.healthz),
    path("asset/<int:pk>/", v.asset_file, name="asset"),
    path("api/projects/", v.api_projects),
    path("api/projects/import/", v.api_import),
    path("api/projects/<int:pk>/", v.api_project),
    path("api/projects/<int:pk>/bundle/", v.api_bundle),
    path("api/projects/<int:pk>/versions/", v.api_versions),
    path("api/projects/<int:pk>/versions/<int:vid>/restore/", v.api_version_restore),
    path("api/backup/", v.api_backup),
    path("api/backup/restore/", v.api_backup_restore),
    path("api/assets/", v.api_assets),
    path("api/assets/<int:pk>/", v.api_asset),
    path("api/stats/", v.api_stats),
    path("api/ai/status/", v.api_ai_status),
    path("api/ai/outline/", v.api_ai_outline),
    path("api/tts/", v.api_tts),
]
