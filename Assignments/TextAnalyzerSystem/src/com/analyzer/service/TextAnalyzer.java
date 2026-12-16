package com.analyzer.service;

import com.analyzer.model.WordStatistics;
import com.analyzer.util.TextParser;

import java.util.*;

/**
 * Service managing unique words and text analysis using Java's TreeSet collection.
 */
public class TextAnalyzer {

    // TreeSet maintaining unique words in natural alphabetical order
    private final TreeSet<String> uniqueWords = new TreeSet<>();

    // Tracks total word occurrences from original input
    private int totalWordCount = 0;

    public TextAnalyzer() {
    }

    public TextAnalyzer(String initialParagraph) {
        processParagraph(initialParagraph);
    }

    /**
     * Extracts individual words, strips punctuation, converts to lowercase,
     * and stores unique words in alphabetical order using TreeSet.add().
     */
    public synchronized void processParagraph(String paragraph) {
        uniqueWords.clear();
        totalWordCount = 0;
        appendParagraph(paragraph);
    }

    /**
     * Appends an additional paragraph into the analyzer without clearing existing words.
     * TreeSet automatically ignores duplicates.
     */
    public synchronized void appendParagraph(String paragraph) {
        List<String> words = TextParser.extractWords(paragraph);
        totalWordCount += words.size();
        for (String word : words) {
            uniqueWords.add(word); // TreeSet.add() ensures uniqueness and sorted order
        }
    }

    /**
     * Returns an unmodifiable view of all unique words in alphabetical order.
     */
    public Set<String> getUniqueWords() {
        return Collections.unmodifiableSet(uniqueWords);
    }

    /**
     * Returns the first (lexicographically smallest) word using TreeSet.first().
     */
    public String getFirstWord() {
        return uniqueWords.isEmpty() ? null : uniqueWords.first();
    }

    /**
     * Returns the last (lexicographically largest) word using TreeSet.last().
     */
    public String getLastWord() {
        return uniqueWords.isEmpty() ? null : uniqueWords.last();
    }

    /**
     * Calculates statistics: total words, unique words, duplicate words, longest word, and shortest word.
     */
    public WordStatistics getStatistics() {
        if (uniqueWords.isEmpty()) {
            return new WordStatistics(0, 0, 0, "N/A", "N/A");
        }

        int uniqueCount = uniqueWords.size();
        int duplicateCount = Math.max(0, totalWordCount - uniqueCount);

        String longest = "";
        String shortest = null;

        for (String word : uniqueWords) {
            if (word.length() > longest.length()) {
                longest = word;
            }
            if (shortest == null || word.length() < shortest.length()) {
                shortest = word;
            }
        }

        return new WordStatistics(totalWordCount, uniqueCount, duplicateCount, longest, shortest != null ? shortest : "");
    }

    /**
     * Checks if a word exists in the TreeSet using TreeSet.contains().
     */
    public boolean containsWord(String word) {
        String cleaned = TextParser.cleanWord(word);
        return uniqueWords.contains(cleaned);
    }

    /**
     * Returns all unique words starting with characters within [startChar, endChar] inclusive.
     * Leverages TreeSet.subSet().
     */
    public NavigableSet<String> getWordsInRange(char startChar, char endChar) {
        char s = Character.toLowerCase(startChar);
        char e = Character.toLowerCase(endChar);

        if (s > e) {
            char temp = s;
            s = e;
            e = temp;
        }

        String fromElement = String.valueOf(s);
        // Next character beyond e ensures all words starting with e are included
        String toElement = String.valueOf((char) (e + 1));

        return Collections.unmodifiableNavigableSet(uniqueWords.subSet(fromElement, true, toElement, false));
    }

    /**
     * Returns all unique words starting with a specific character.
     * Leverages TreeSet.subSet().
     */
    public NavigableSet<String> getWordsStartingWith(char prefix) {
        return getWordsInRange(prefix, prefix);
    }

    /**
     * Returns the next lexicographically higher word using TreeSet.higher().
     */
    public String getNextHigherWord(String word) {
        String cleaned = TextParser.cleanWord(word);
        return uniqueWords.higher(cleaned);
    }

    /**
     * Returns the previous lexicographically lower word using TreeSet.lower().
     */
    public String getPreviousLowerWord(String word) {
        String cleaned = TextParser.cleanWord(word);
        return uniqueWords.lower(cleaned);
    }

    /**
     * Removes a word from the TreeSet using TreeSet.remove().
     */
    public synchronized boolean removeWord(String word) {
        String cleaned = TextParser.cleanWord(word);
        return uniqueWords.remove(cleaned);
    }

    /**
     * Returns all unique words in reverse (descending) alphabetical order using TreeSet.descendingSet().
     */
    public NavigableSet<String> getWordsInReverseOrder() {
        return Collections.unmodifiableNavigableSet(uniqueWords.descendingSet());
    }

    /**
     * Returns words strictly smaller than the given word using TreeSet.headSet().
     */
    public NavigableSet<String> getWordsBefore(String word) {
        String cleaned = TextParser.cleanWord(word);
        return Collections.unmodifiableNavigableSet(uniqueWords.headSet(cleaned, false));
    }

    /**
     * Returns words greater than or equal to the given word using TreeSet.tailSet().
     */
    public NavigableSet<String> getWordsFrom(String word) {
        String cleaned = TextParser.cleanWord(word);
        return Collections.unmodifiableNavigableSet(uniqueWords.tailSet(cleaned, true));
    }

    /**
     * Finds all palindromic words in the unique word set.
     */
    public List<String> getPalindromicWords() {
        List<String> palindromes = new ArrayList<>();
        for (String word : uniqueWords) {
            if (TextParser.isPalindrome(word)) {
                palindromes.add(word);
            }
        }
        return Collections.unmodifiableList(palindromes);
    }

    /**
     * Finds all words whose character length is greater than a specified threshold.
     */
    public List<String> getWordsLongerThan(int minLength) {
        List<String> result = new ArrayList<>();
        for (String word : uniqueWords) {
            if (word.length() > minLength) {
                result.add(word);
            }
        }
        return Collections.unmodifiableList(result);
    }

    /**
     * Identifies all words in the set that differ from targetWord by only one character.
     */
    public List<String> getWordsDifferingByOneChar(String targetWord) {
        String cleaned = TextParser.cleanWord(targetWord);
        List<String> matches = new ArrayList<>();
        for (String word : uniqueWords) {
            if (TextParser.differsByOneCharacter(cleaned, word)) {
                matches.add(word);
            }
        }
        return Collections.unmodifiableList(matches);
    }

    /**
     * Finds the longest sequence of words whose initial characters form an unbroken
     * consecutive alphabetical sequence (e.g., words starting with 'a', 'b', 'c', ...).
     */
    public List<String> getLongestConsecutiveAlphabeticalSequence() {
        if (uniqueWords.isEmpty()) {
            return Collections.emptyList();
        }

        // Collect one representative word per starting character
        Map<Character, String> firstWordPerChar = new LinkedHashMap<>();
        for (String word : uniqueWords) {
            char firstChar = word.charAt(0);
            firstWordPerChar.putIfAbsent(firstChar, word);
        }

        List<Character> sortedChars = new ArrayList<>(firstWordPerChar.keySet());
        Collections.sort(sortedChars);

        List<String> longestSeq = new ArrayList<>();
        List<String> currentSeq = new ArrayList<>();

        for (int i = 0; i < sortedChars.size(); i++) {
            char ch = sortedChars.get(i);
            if (currentSeq.isEmpty()) {
                currentSeq.add(firstWordPerChar.get(ch));
            } else {
                char prevChar = currentSeq.get(currentSeq.size() - 1).charAt(0);
                if (ch == prevChar + 1) {
                    currentSeq.add(firstWordPerChar.get(ch));
                } else {
                    if (currentSeq.size() > longestSeq.size()) {
                        longestSeq = new ArrayList<>(currentSeq);
                    }
                    currentSeq.clear();
                    currentSeq.add(firstWordPerChar.get(ch));
                }
            }
        }

        if (currentSeq.size() > longestSeq.size()) {
            longestSeq = new ArrayList<>(currentSeq);
        }

        return Collections.unmodifiableList(longestSeq);
    }

    /**
     * Formats a collection of words into a single spaced string.
     */
    public static String formatWordList(Iterable<String> words) {
        StringJoiner sj = new StringJoiner(" ");
        for (String w : words) {
            sj.add(w);
        }
        return sj.toString();
    }
}
