"""
Nigar Studio — settings. Everything is configurable via .env or environment variables.
تنظیمات استودیو نگار — همه‌چیز از طریق فایل .env یا متغیرهای محیطی قابل تغییر است.
"""
import os
import sys
import tempfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
STUDIO_VERSION = "1.15.0"


def _load_dotenv(path):
    """Read .env without any external library / خواندن .env بدون کتابخانه‌ی خارجی."""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_dotenv(BASE_DIR / ".env")


def env_bool(name, default=False):
    return os.environ.get(name, str(default)).strip().lower() in ("1", "true", "yes", "on")


def env_int(name, default):
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


# ---------------------------------------------------------------- security
DEBUG = env_bool("DJANGO_DEBUG", True)
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-change-me-" + "x" * 30)
if not DEBUG and SECRET_KEY.startswith("dev-only"):
    raise RuntimeError("Set DJANGO_SECRET_KEY in .env for production / در حالت production کلید مخفی را در .env بگذارید")
ALLOWED_HOSTS = [h.strip() for h in os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1],testserver").split(",") if h.strip()]
CSRF_TRUSTED_ORIGINS = [o.strip() for o in os.environ.get("DJANGO_CSRF_TRUSTED_ORIGINS", "").split(",") if o.strip()]

LOGIN_REQUIRED = env_bool("STUDIO_LOGIN_REQUIRED", False)
LOGIN_URL = "/accounts/login/"
LOGIN_REDIRECT_URL = "/"
LOGOUT_REDIRECT_URL = "/accounts/login/"

# ---------------------------------------------------------------- apps
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "studio",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "studio.middleware.LoginRequiredMiddleware",
]
try:  # whitenoise is optional in development / در توسعه اختیاری است
    import whitenoise  # noqa: F401
    MIDDLEWARE.insert(1, "whitenoise.middleware.WhiteNoiseMiddleware")
    _STATIC_BACKEND = "whitenoise.storage.CompressedStaticFilesStorage"
except ImportError:  # pragma: no cover
    _STATIC_BACKEND = "django.contrib.staticfiles.storage.StaticFilesStorage"

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
        "studio.context_processors.ui",
    ]},
}]

# ---------------------------------------------------------------- database: sqlite (default) | postgres
DB_KIND = os.environ.get("STUDIO_DB", "sqlite").lower()
if DB_KIND in ("postgres", "postgresql", "pg"):
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("POSTGRES_DB", "nigar"),
        "USER": os.environ.get("POSTGRES_USER", "nigar"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", ""),
        "HOST": os.environ.get("POSTGRES_HOST", "127.0.0.1"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
        "CONN_MAX_AGE": 60,
    }}
else:
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": os.environ.get("SQLITE_PATH", str(BASE_DIR / "db.sqlite3")),
        "OPTIONS": {"timeout": 20},
    }}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
AUTH_PASSWORD_VALIDATORS = [{"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"}]

# ---------------------------------------------------------------- i18n: we ship our own 3-language system
LANGUAGE_CODE = "en"
TIME_ZONE = os.environ.get("TIME_ZONE", "Asia/Baghdad")
USE_I18N = False
USE_TZ = True

# ---------------------------------------------------------------- static & media
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": _STATIC_BACKEND},
}
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", str(BASE_DIR / "media")))
MEDIA_URL = "/media/"
STUDIO_MAX_UPLOAD_MB = env_int("STUDIO_MAX_UPLOAD_MB", 80)
STUDIO_MAX_PROJECT_MB = 12
DATA_UPLOAD_MAX_MEMORY_SIZE = 24 * 1024 * 1024      # project JSON bodies
FILE_UPLOAD_MAX_MEMORY_SIZE = 4 * 1024 * 1024       # larger uploads stream to disk

# ---------------------------------------------------------------- optional AI (Anthropic API or a local Ollama server)
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-5")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3.1")
AI_TIMEOUT = env_int("STUDIO_AI_TIMEOUT", 90)

# ---------------------------------------------------------------- production hardening
# Warnings and errors go to a small rotating file, written without messages (see studio/logsafe.py).
# Tests log to a temporary folder so they do not pollute the report on the diagnostics page.
LOG_DIR = Path(tempfile.mkdtemp()) if sys.argv[1:2] == ["test"] else Path(os.environ.get("STUDIO_LOG_DIR") or BASE_DIR / "logs")
LOG_FILE = LOG_DIR / "studio.log"
try:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    _log_handler = {"class": "logging.handlers.RotatingFileHandler", "filename": str(LOG_FILE), "maxBytes": 512 * 1024,
                    "backupCount": 2, "encoding": "utf-8", "delay": True, "level": "WARNING", "formatter": "safe"}
except OSError:
    _log_handler = {"class": "logging.NullHandler"}  # read-only folder: the app must still start
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"safe": {"()": "studio.logsafe.SafeFormatter"}},
    "handlers": {"safe_file": _log_handler},
    "root": {"handlers": ["safe_file"], "level": "WARNING"},
}

# DJANGO_DEBUG=0 + STUDIO_HTTPS=1 (behind an HTTPS reverse proxy) turns on secure cookies, HSTS and redirects.
if not DEBUG:
    SECURE_CONTENT_TYPE_NOSNIFF = True
    if env_bool("STUDIO_HTTPS", False):
        SESSION_COOKIE_SECURE = True
        CSRF_COOKIE_SECURE = True
        SECURE_SSL_REDIRECT = env_bool("STUDIO_SSL_REDIRECT", True)
        SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
        SECURE_HSTS_SECONDS = env_int("STUDIO_HSTS_SECONDS", 3600)
X_FRAME_OPTIONS = "SAMEORIGIN"
