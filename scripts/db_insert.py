"""Insert words into the database (words that already exist are skipped).

Usage:
    python db_insert.py palavra
    python db_insert.py palavra1 palavra2 palavra3
"""

import argparse
from contextlib import closing
from pathlib import Path

from common import DB_PATH, connect, normalize_word, sqlite3, use_utf8_output


def main():
    use_utf8_output()
    parser = argparse.ArgumentParser(description="Insert words into the database.")
    parser.add_argument("words", nargs="+", help="words to insert")
    parser.add_argument("--db", type=Path, default=DB_PATH, help="database file")
    args = parser.parse_args()

    try:
        with closing(connect(args.db)) as connection, connection:
            for raw_word in args.words:
                word = normalize_word(raw_word)
                if not word:
                    continue
                exists = connection.execute("SELECT 1 FROM words WHERE word = ? LIMIT 1", (word,)).fetchone()
                if exists:
                    print(f"'{word}' already exists.")
                else:
                    connection.execute("INSERT INTO words (word) VALUES (?)", (word,))
                    print(f"'{word}' inserted.")
    except sqlite3.Error as e:
        raise SystemExit(f"SQLite error: {e}")


if __name__ == "__main__":
    main()
