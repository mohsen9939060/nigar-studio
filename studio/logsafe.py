"""
Server log format that is safe to share in a bug report.
Record messages and exception texts are never written, because they can quote project content
or settings. Only time, level, logger, HTTP status, path, exception type and code locations are kept.
"""
import logging
import traceback
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _where(filename):
    p = Path(filename)
    try:
        return p.relative_to(BASE_DIR).as_posix()
    except ValueError:
        return "/".join(p.parts[-3:])  # library code: never print the home directory


class SafeFormatter(logging.Formatter):
    def format(self, record):
        out = [self.formatTime(record, "%Y-%m-%d %H:%M:%S"), record.levelname, record.name]
        status = getattr(record, "status_code", None)
        if status:
            out.append(f"status={status}")
        path = getattr(getattr(record, "request", None), "path", "")
        if path:
            out.append("path=" + ascii(path[:200])[1:-1])  # ascii() keeps one record on one line
        if record.exc_info and record.exc_info[0]:
            kind, _, tb = record.exc_info
            frames = traceback.extract_tb(tb)[-8:]
            out.append(f"{kind.__name__} @ " + " > ".join(f"{_where(f.filename)}:{f.lineno} {f.name}" for f in frames))
        return " ".join(out)


def tail(path, lines=50, max_bytes=64 * 1024):
    """Last lines of the log file; an unreadable or missing file gives an empty list."""
    try:
        with open(path, "rb") as fh:
            fh.seek(0, 2)
            fh.seek(max(0, fh.tell() - max_bytes))
            return fh.read().decode("utf-8", "replace").splitlines()[-lines:]
    except OSError:
        return []
