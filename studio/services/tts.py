"""
Optional narration voices (text → speech) with the free `edge-tts` package (pip install edge-tts, needs internet).
Kurdish (Sorani) has no good online voice → record your own voice or upload a file for Kurdish.
صدای گوینده‌ی خودکار (اختیاری) با بسته‌ی edge-tts؛ برای کردی سورانی صدای خودتان را ضبط کنید.
"""
import asyncio

VOICES = {
    "fa": [("fa-IR-DilaraNeural", "Dilara (female)"), ("fa-IR-FaridNeural", "Farid (male)")],
    "en": [("en-US-AriaNeural", "Aria (female)"), ("en-US-GuyNeural", "Guy (male)"), ("en-GB-SoniaNeural", "Sonia (UK female)"), ("en-GB-RyanNeural", "Ryan (UK male)")],
    "ku": [],
}


def available():
    try:
        import edge_tts  # noqa: F401
        return True
    except ImportError:
        return False


async def _synth(text, voice, rate):
    import edge_tts
    chunks = []
    async for ch in edge_tts.Communicate(text, voice, rate=rate).stream():
        if ch["type"] == "audio":
            chunks.append(ch["data"])
    return b"".join(chunks)


def synth(text, voice, speed=1.0):
    rate = f"{int(round((max(0.6, min(1.6, float(speed))) - 1) * 100)):+d}%"
    return asyncio.run(_synth(text[:5000], voice, rate))
