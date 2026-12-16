package com.analyzer.util;

import java.util.ArrayList;
import java.util.List;

/**
 * Utility class for text extraction, word cleaning, normalization, and word comparisons.
 */
public final class TextParser {

    private TextParser() {
        // Utility class
    }

    /**
     * Extracts individual normalized words from a paragraph in order of occurrence.
     * Converts to lowercase and removes punctuation marks.
     */
    public static List<String> extractWords(String paragraph) {
        List<String> words = new ArrayList<>();
        if (paragraph == null || paragraph.trim().isEmpty()) {
            return words;
        }

        // Split text on whitespace
        String[] tokens = paragraph.trim().split("\\s+");
        for (String token : tokens) {
            // Remove punctuation marks: commas, full stops, question marks, exclamation marks, quotes, etc.
            String cleaned = token.replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
            if (!cleaned.isEmpty()) {
                words.add(cleaned);
            }
        }
        return words;
    }

    /**
     * Cleans an individual word by trimming, removing non-alphanumeric punctuation, and lowercasing.
     */
    public static String cleanWord(String word) {
        if (word == null) {
            return "";
        }
        return word.replaceAll("[^a-zA-Z0-9]", "").trim().toLowerCase();
    }

    /**
     * Checks if a word is a palindrome (reads the same forwards and backwards).
     */
    public static boolean isPalindrome(String word) {
        if (word == null || word.isEmpty()) {
            return false;
        }
        int left = 0;
        int right = word.length() - 1;
        while (left < right) {
            if (word.charAt(left) != word.charAt(right)) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }

    /**
     * Checks if two words have the same length and differ by exactly one character (e.g. cat, bat, hat).
     */
    public static boolean differsByOneCharacter(String w1, String w2) {
        if (w1 == null || w2 == null || w1.length() != w2.length() || w1.equals(w2)) {
            return false;
        }
        int diffCount = 0;
        for (int i = 0; i < w1.length(); i++) {
            if (w1.charAt(i) != w2.charAt(i)) {
                diffCount++;
                if (diffCount > 1) {
                    return false;
                }
            }
        }
        return diffCount == 1;
    }
}
