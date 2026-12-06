"""Recreate the database from the text file (one word per line).

Usage:
    python db_create.py            # creates Palavras_PT-BR.db if it does not exist
    python db_create.py --force    # replaces an existing database
    python db_create.py --index    # also adds a UNIQUE index on "word" (local use only)
"""

import argparse
import os
import time
from pathlib import Path

from common import DB_PATH, TXT_PATH, normalize_word, sqlite3, use_utf8_output


def read_words(txt_path):
    """Words from the text file, normalized, without blanks or duplicates, in file order."""
    seen = set()
    duplicates = 0
    words = []
    # utf-8-sig also drops a BOM at the very start of the file
    with open(txt_path, "r", encoding="utf-8-sig") as file:
        for line in file:
            word = normalize_word(line)
            if not word:
                continue
            if word in seen:
                duplicates += 1
                continue
            seen.add(word)
            words.append(word)
    return words, duplicates


def create_database(db_path, words, with_index):
    connection = sqlite3.connect(db_path)
    try:
        connection.execute("""
            CREATE TABLE words (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                word TEXT
            )
        """)
        # One transaction for all rows: much faster than one commit per word
        with connection:
            connection.executemany("INSERT INTO words (word) VALUES (?)", ((w,) for w in words))
        if with_index:
            connection.execute("CREATE UNIQUE INDEX idx_words_word ON words (word)")
        connection.execute("VACUUM")
    finally:
        connection.close()


def main():
    use_utf8_output()
    parser = argparse.ArgumentParser(description="Recreate the database from the text file.")
    parser.add_argument("--txt", type=Path, default=TXT_PATH, help="source text file, one word per line")
    parser.add_argument("--db", type=Path, default=DB_PATH, help="database file to create")
    parser.add_argument("--force", action="store_true", help="replace the database if it already exists")
    parser.add_argument("--index", action="store_true",
                        help="add a UNIQUE index on word: exact lookups get much faster, but the file "
                             "doubles in size (do not use it for the database published on the website)")
    args = parser.parse_args()

    if args.db.exists() and not args.force:
        raise SystemExit(f"{args.db} already exists. Use --force to replace it.")

    start = time.time()
    words, duplicates = read_words(args.txt)
    print(f"Read {len(words):,} words from {args.txt.name} ({duplicates:,} duplicates skipped).")

    # Build into a temporary file and swap at the end, so a failure never leaves a broken database
    tmp_path = args.db.with_name(args.db.name + ".tmp")
    if tmp_path.exists():
        tmp_path.unlink()
    try:
        create_database(tmp_path, words, args.index)
        os.replace(tmp_path, args.db)
    except BaseException:
        if tmp_path.exists():
            tmp_path.unlink()
        raise

    size_mb = args.db.stat().st_size / 1024 / 1024
    print(f"Created {args.db.name} with {len(words):,} words ({size_mb:.1f} MB) in {time.time() - start:.1f}s.")


if __name__ == "__main__":
    main()
