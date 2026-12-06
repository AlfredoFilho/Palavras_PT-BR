from AVLTree import AVLTree
from common import TXT_PATH, normalize_word, use_utf8_output

use_utf8_output()

# Create an AVL tree
tree = AVLTree()

# Open and read the words file
print("Loading words into the AVL tree...")
with open(TXT_PATH, "r", encoding="utf-8-sig") as file:
    for line in file:
        word = normalize_word(line)
        if word:
            tree.insert(word)
print("Done.")

try:
    print("\nPress Ctrl + C to exit")
    while True:

        word = normalize_word(input("Enter a word to search: "))
        result = tree.search(word)

        if result:
            print(f"{word} found in the AVL tree.\n")
        else:
            print(f"{word} not found in the AVL tree.\n")
except (KeyboardInterrupt, EOFError):
    print("\nExiting the program. Bye!")
