from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import redirect

OPEN_PREFIXES = ("/accounts/", "/static/", "/healthz", "/admin/")


class LoginRequiredMiddleware:
    """If STUDIO_LOGIN_REQUIRED=1 every page and API needs a login / اگر فعال باشد ورود اجباری است."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if settings.LOGIN_REQUIRED and not request.user.is_authenticated and not request.path.startswith(OPEN_PREFIXES):
            if request.path.startswith("/api/"):
                return JsonResponse({"ok": False, "error": "auth"}, status=401)
            return redirect(f"{settings.LOGIN_URL}?next={request.path}")
        return self.get_response(request)
