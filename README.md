# Palavras PT-BR (Português Brasileiro)
## Words PT-BR (Brazilian Portuguese)

<hr>

**Palavras_PT-BR.db**: A sqlite database <br>
**Palavras_PT-BR.txt**: Text file, one word per line <br>
**Current number of words:** 1.916.706<br>
<hr>

#### Website
To access a preview of the words, visit **[https://alfredofilho.github.io/Palavras_PT-BR/](https://alfredofilho.github.io/Palavras_PT-BR/)**

#### scripts/

Python 3, no extra packages needed (`pysqlite3` is used if installed). The scripts can be run from any folder.

  - `db_select.py`: Runs a read-only query, without the website's LIMIT.
  - `db_insert.py`: Inserts words into the database (existing words are skipped).
  - `db_delete.py`: Deletes words from the database.
  - `db_create.py`: Recreates the database from the text file.
  - `AVLTree.py`: Implements an AVL Binary Tree.
  - `example_usage_tree.py`: Contains a example of AVL Tree usage.

```bash
python scripts/db_select.py                                              # number of words
python scripts/db_select.py "SELECT word FROM words WHERE word LIKE '%lho'"
python scripts/db_select.py "SELECT word FROM words" > words.txt         # save to a file (UTF-8)

python scripts/db_insert.py palavra1 palavra2
python scripts/db_delete.py palavra1 palavra2

python scripts/db_create.py --force          # rebuild Palavras_PT-BR.db from Palavras_PT-BR.txt
python scripts/db_create.py --force --index  # + UNIQUE index: faster lookups, but the file doubles in size
```

Use `--help` on any script to see all options.



#### How was this file created?
- As a first base I used the [IntelliJ dictionary](https://github.com/rafaelsc/IntelliJ.Portuguese.Brazil.Dictionary)
- Web scraping to get some popular [Brazilian Portuguese verbs](https://www.conjugacao.com.br/verbos-populares/)
- [Spacy](https://spacy.io/models/pt#pt_core_news_sm) to separate all verbs in the infinitive tense 
    - Web scraping again to conjugate in all verb tenses with the website [https://www.conjugacao.com.br/](https://www.conjugacao.com.br/)
- Deleted roman numerals
- Some suspicious words that seemed wrong were deleted
- I added a few manually that I saw were missing