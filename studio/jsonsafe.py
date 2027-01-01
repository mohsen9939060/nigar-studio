"""
Guards for JSON that the standard library accepts but the app cannot safely handle:
NaN/Infinity (rows saved by versions before 1.23.3 may hold them) and very deep nesting.
"""
import json
import math

MAX_DEPTH = 200  # far above any real project, far below Python's recursion limit


def loads(text):
    """json.loads that reads NaN/Infinity as null."""
    return json.loads(text, parse_constant=lambda _: None)


def finite(x):
    """A number that is safe to send as JSON: non-finite values become 0."""
    return x if math.isfinite(x) else 0


def too_deep(node, limit=MAX_DEPTH):
    """True if lists/objects are nested more than `limit` levels. Iterative, so it cannot overflow itself."""
    stack = [(node, 1)]
    while stack:
        node, depth = stack.pop()
        if isinstance(node, (dict, list)):
            if depth > limit:
                return True
            stack.extend((child, depth + 1) for child in (node.values() if isinstance(node, dict) else node))
    return False
