"""
NaN and Infinity are not valid JSON, but rows saved by versions before 1.23.3 may hold them.
Everything read back from the database or a backup goes through these helpers.
"""
import json
import math


def loads(text):
    """json.loads that reads NaN/Infinity as null."""
    return json.loads(text, parse_constant=lambda _: None)


def finite(x):
    """A number that is safe to send as JSON: non-finite values become 0."""
    return x if math.isfinite(x) else 0
