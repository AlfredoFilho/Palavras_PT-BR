"""Shared helpers for the database scripts."""

import sys
from pathlib import Path

# pysqlite3 ships a recent SQLite build; fall back to the standard library module,
# which is always available (pysqlite3 is hard to install on Windows).
try:
    import pysqlite3 as sqlite3
except ImportError:
    import sqlite3

# Paths are relative to the repository, so the scripts work from any folder
ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "Palavras_PT-BR.db"
TXT_PATH = ROOT / "Palavras_PT-BR.txt"

# Invisible characters that must never be part of a word
_INVISIBLE = dict.fromkeys(map(ord, "﻿​‌‍­"))


def use_utf8_output():
    """Print accents correctly on Windows, also when the output is redirected to a file."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")


def normalize_word(word):
    """Words are stored trimmed, lowercase and without invisible characters."""
    return word.translate(_INVISIBLE).strip().lower()


def connect(db_path=DB_PATH, read_only=False):
    """Open the database; fails clearly instead of creating an empty file by mistake."""
    db_path = Path(db_path)
    if not db_path.exists():
        raise SystemExit(f"Database not found: {db_path}\nCreate it with: python db_create.py")
    if read_only:
        return sqlite3.connect(f"{db_path.as_uri()}?mode=ro", uri=True)
    return sqlite3.connect(db_path)
