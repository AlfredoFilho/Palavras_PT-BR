"""Delete words from the database (exact match).

Usage:
    python db_delete.py palavra
    python db_delete.py palavra1 palavra2 palavra3
"""

import argparse
from contextlib import closing
from pathlib import Path

from common import DB_PATH, connect, normalize_word, sqlite3, use_utf8_output


def main():
    use_utf8_output()
    parser = argparse.ArgumentParser(description="Delete words from the database.")
    parser.add_argument("words", nargs="+", help="words to delete")
    parser.add_argument("--db", type=Path, default=DB_PATH, help="database file")
    args = parser.parse_args()

    total = 0
    try:
        with closing(connect(args.db)) as connection, connection:
            for raw_word in args.words:
                word = normalize_word(raw_word)
                deleted = connection.execute("DELETE FROM words WHERE word = ?", (word,)).rowcount
                total += deleted
                print(f"'{word}': {deleted} deleted." if deleted else f"'{word}': not found.")
    except sqlite3.Error as e:
        raise SystemExit(f"SQLite error: {e}")

    print(f"Total deleted: {total}.")


if __name__ == "__main__":
    main()
