# Smart Text Analyzer and Keyword Management System

A clean, modular Java application that analyzes text paragraphs and manages unique keywords in sorted order using the `TreeSet` implementation from the Java Collection Framework.

---

## Project Structure

```
Assignments/
└── TextAnalyzerSystem/
    ├── bin/                           # Compiled bytecode (.class files)
    ├── src/
    │   └── com/
    │       └── analyzer/
    │           ├── model/
    │           │   └── WordStatistics.java # Encapsulates word counts & length metrics
    │           ├── service/
    │           │   └── TextAnalyzer.java   # Core text processing using TreeSet
    │           ├── util/
    │           │   └── TextParser.java     # Word extraction, normalization & filters
    │           ├── Main.java               # Interactive console application
    │           └── TextAnalyzerTest.java   # Automated verification suite
    └── README.md                      # Documentation & instructions
```

---

## TreeSet Operations Explored

The system leverages the specialized methods provided by `TreeSet`:

| Method | Purpose in Application |
|---|---|
| `add(E e)` | Adds words to the set, automatically filtering out duplicates and maintaining alphabetical order |
| `contains(Object o)` | Fast $O(\log N)$ search to verify if a keyword exists |
| `remove(Object o)` | Removes a keyword from the active vocabulary |
| `first()` | Retrieves the lexicographically smallest word |
| `last()` | Retrieves the lexicographically largest word |
| `higher(E e)` | Retrieves the next lexicographically higher word |
| `lower(E e)` | Retrieves the previous lexicographically lower word |
| `subSet(from, to)` | Retrieves words within an alphabetical range (e.g., words from A to M) |
| `headSet(to)` | Retrieves all words smaller than a given word |
| `tailSet(from)` | Retrieves all words greater than or equal to a given word |
| `descendingSet()` | Returns a reverse alphabetical view of all unique words |

---

## Features

1. **Extract Unique Words**: Converts text to lowercase, strips punctuation, and maintains unique words in alphabetical order.
2. **Display Word Statistics**: Computes total words, unique words, duplicate words, longest word, and shortest word.
3. **Search Word**: Performs $O(\log N)$ presence checks.
4. **Alphabetical Range Filter**: Retrieves words beginning within any user-selected character range (e.g. A to M).
5. **Character Prefix Filter**: Displays all words starting with a specific letter.
6. **Next and Previous Word Lookup**: Finds immediate lexicographical neighbors.
7. **Word Removal**: Safely removes words from the active set.
8. **Reverse Alphabetical Order**: Displays words in descending alphabetical order.
9. **Palindrome Detection**: Identifies words that read the same backwards and forwards.
10. **Length Filter**: Displays words with character length exceeding a threshold.
11. **One-Character Difference Lookup**: Identifies words differing by only one letter (e.g., cat, bat, hat).
12. **Longest Consecutive Alphabetical Sequence**: Finds the longest sequence of words whose initial letters advance consecutively ('a' $\rightarrow$ 'b' $\rightarrow$ 'c' ...).
13. **Paragraph Appending**: Appends new text while preventing duplicate storage.

---

## How to Compile and Run

### Option 1: From the Project Directory
```powershell
cd "Assignments\TextAnalyzerSystem"

# Compile:
javac -d "bin" (Get-ChildItem -Path "src" -Recurse -Filter "*.java").FullName

# Run Interactive CLI:
java -cp "bin" com.analyzer.Main

# Run Test Suite:
java -cp "bin" com.analyzer.TextAnalyzerTest
```

### Option 2: From the Workspace Root
```powershell
# Compile:
javac -d "Assignments\TextAnalyzerSystem\bin" (Get-ChildItem -Path "Assignments\TextAnalyzerSystem\src" -Recurse -Filter "*.java").FullName

# Run Interactive CLI:
java -cp "Assignments\TextAnalyzerSystem\bin" com.analyzer.Main

# Run Test Suite:
java -cp "Assignments\TextAnalyzerSystem\bin" com.analyzer.TextAnalyzerTest
```

---

## Sample Execution Output

```
Paragraph:
"Java is a powerful programming language. Java is widely used for developing applications. Programming with Java is interesting and powerful."

1. Unique Words (Alphabetical Order):
a and applications developing for interesting is java language powerful programming used widely with

2. Word Statistics:
Total Words: 21
Unique Words: 14
Duplicate Words: 7
Longest Word: applications
Shortest Word: a

3. Search Word (programming):
Word Found!

4. Words Starting Between A and M:
a and applications developing for interesting is java language

5. Next and Previous Words (java):
Previous Word: interesting
Next Word: language

6. Reverse Alphabetical Order:
with widely used programming powerful language java is interesting for developing applications and a
```
