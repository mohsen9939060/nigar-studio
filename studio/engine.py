"""Engine script order, taken from engine_manifest.json (the only place it is written)."""
import json
from pathlib import Path

_M = json.loads((Path(__file__).resolve().parent / "engine_manifest.json").read_text(encoding="utf-8"))


def scripts(consumer=None):
    """Static paths of the engine files, in load order, without the ones this consumer skips."""
    skip = set(_M["skip"].get(consumer, ()))
    return [f"studio/js/engine/{n}.js" for n in _M["files"] if n not in skip]
