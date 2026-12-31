#!/usr/bin/env python3
"""
Shared by setup.sh and setup.bat (standard library only, so it runs before pip).
  env_setup.py [--root DIR]        create .env with a random secret key; an existing .env is never changed
  env_setup.py [--root DIR] --db   print the configured database: sqlite or postgres
"""
import argparse
import os
import secrets
from pathlib import Path

PLACEHOLDER = b"change-me-to-a-long-random-string"


def create_env(root):
    data = (root / ".env.example").read_bytes().replace(PLACEHOLDER, secrets.token_urlsafe(48).encode())
    try:  # O_EXCL makes overwriting impossible; 0600 keeps the key private on Linux and macOS
        fd = os.open(root / ".env", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        if PLACEHOLDER in (root / ".env").read_bytes():
            print("WARNING: .env still has the example DJANGO_SECRET_KEY. Replace it with a long random value.")
        else:
            print(".env already exists, left unchanged.")
        return
    with os.fdopen(fd, "wb") as fh:
        fh.write(data)
    print("Created .env with a new secret key.")


def database(root):
    """Same precedence as config/settings.py: environment first, then the first matching line of .env."""
    value = os.environ.get("STUDIO_DB")
    env = root / ".env"
    if value is None and env.exists():
        for line in env.read_text(encoding="utf-8-sig").splitlines():
            key, sep, rest = line.strip().partition("=")
            if sep and key.strip() == "STUDIO_DB":
                value = rest.strip().strip('"').strip("'")
                break
    return "postgres" if (value or "").lower() in ("postgres", "postgresql", "pg") else "sqlite"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    ap.add_argument("--db", action="store_true")
    a = ap.parse_args()
    if a.db:
        print(database(a.root))
    else:
        create_env(a.root)


if __name__ == "__main__":
    main()
