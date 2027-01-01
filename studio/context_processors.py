from django.conf import settings

LANGS = {"fa": "rtl", "ku": "rtl", "en": "ltr"}
HTML_LANG = {"fa": "fa", "ku": "ckb", "en": "en"}


def ui(request):
    """UI language & theme come from cookies so the very first paint is already right (no flash)."""
    lang = request.COOKIES.get("ns_lang", "fa")
    if lang not in LANGS:
        lang = "fa"
    theme = request.COOKIES.get("ns_theme", "auto")
    if theme not in ("light", "sand", "sage", "dark", "dusk", "auto"):
        theme = "auto"
    return {"UI_LANG": lang, "UI_DIR": LANGS[lang], "UI_HTML_LANG": HTML_LANG[lang], "UI_THEME": theme,
            "V": settings.STUDIO_VERSION, "LOGIN_REQUIRED": settings.LOGIN_REQUIRED}
