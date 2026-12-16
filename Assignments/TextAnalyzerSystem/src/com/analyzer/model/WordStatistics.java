package com.analyzer.model;

/**
 * Encapsulates statistical metrics for an analyzed paragraph.
 */
public class WordStatistics {
    private final int totalWords;
    private final int uniqueWords;
    private final int duplicateWords;
    private final String longestWord;
    private final String shortestWord;

    public WordStatistics(int totalWords, int uniqueWords, int duplicateWords,
                          String longestWord, String shortestWord) {
        this.totalWords = totalWords;
        this.uniqueWords = uniqueWords;
        this.duplicateWords = duplicateWords;
        this.longestWord = longestWord;
        this.shortestWord = shortestWord;
    }

    public int getTotalWords() {
        return totalWords;
    }

    public int getUniqueWords() {
        return uniqueWords;
    }

    public int getDuplicateWords() {
        return duplicateWords;
    }

    public String getLongestWord() {
        return longestWord;
    }

    public String getShortestWord() {
        return shortestWord;
    }

    @Override
    public String toString() {
        return String.format(
            "Total Words: %d%nUnique Words: %d%nDuplicate Words: %d%nLongest Word: %s%nShortest Word: %s",
            totalWords, uniqueWords, duplicateWords, longestWord, shortestWord
        );
    }
}
