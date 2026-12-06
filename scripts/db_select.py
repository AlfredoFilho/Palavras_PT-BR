"""Run a query on the database (read-only) and print the result, without the website's LIMIT.

Usage:
    python db_select.py                                            # number of words
    python db_select.py "SELECT word FROM words WHERE word LIKE '%lho'"
    python db_select.py "SELECT * FROM words WHERE length(word) = 5" --header
    python db_select.py "SELECT word FROM words" > words.txt       # save to a file (UTF-8)
"""

import argparse
import sys
from contextlib import closing
from pathlib import Path

from common import DB_PATH, connect, sqlite3, use_utf8_output


def main():
    use_utf8_output()
    parser = argparse.ArgumentParser(description="Run a read-only query and print the rows (tab-separated).")
    parser.add_argument("query", nargs="?", default="SELECT COUNT(*) FROM words", help="SQL query")
    parser.add_argument("--db", type=Path, default=DB_PATH, help="database file")
    parser.add_argument("--header", action="store_true", help="print the column names first")
    args = parser.parse_args()

    try:
        # Read-only connection: the query can never change the database
        with closing(connect(args.db, read_only=True)) as connection:
            cursor = connection.execute(args.query)
            if args.header and cursor.description:
                print("\t".join(column[0] for column in cursor.description))
            count = 0
            for row in cursor:
                print("\t".join("" if value is None else str(value) for value in row))
                count += 1
            if count == 0:
                # stderr: keeps a redirected output file empty
                print("Nothing found.", file=sys.stderr)
    except sqlite3.Error as e:
        raise SystemExit(f"SQLite error: {e}")


if __name__ == "__main__":
    main()
