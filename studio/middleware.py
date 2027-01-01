import ipaddress

from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import redirect

OPEN_PREFIXES = ("/accounts/", "/static/", "/healthz", "/admin/")

# All data leaves (or enters) through these, so without a login they answer this machine only.
LOCAL_ONLY_PREFIX = "/api/backup/"
PROXY_HEADERS = ("HTTP_X_FORWARDED_FOR", "HTTP_X_REAL_IP", "HTTP_FORWARDED")


def from_this_machine(request):
    """True for a direct loopback connection. A proxied request is not: its REMOTE_ADDR is the proxy's."""
    if any(h in request.META for h in PROXY_HEADERS):
        return False
    try:
        ip = ipaddress.ip_address(request.META.get("REMOTE_ADDR", ""))
    except ValueError:
        return False
    return (getattr(ip, "ipv4_mapped", None) or ip).is_loopback


class LoginRequiredMiddleware:
    """If STUDIO_LOGIN_REQUIRED=1 every page and API needs a login."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if settings.LOGIN_REQUIRED and not request.user.is_authenticated and not request.path.startswith(OPEN_PREFIXES):
            if request.path.startswith("/api/"):
                return JsonResponse({"ok": False, "error": "auth"}, status=401)
            return redirect(f"{settings.LOGIN_URL}?next={request.path}")
        if not settings.LOGIN_REQUIRED and request.path.startswith(LOCAL_ONLY_PREFIX) and not from_this_machine(request):
            return JsonResponse({"ok": False, "error": "local only: set STUDIO_LOGIN_REQUIRED=1 to use backups over a network"}, status=403)
        return self.get_response(request)
