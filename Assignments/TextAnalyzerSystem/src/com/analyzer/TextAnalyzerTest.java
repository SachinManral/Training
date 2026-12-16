package com.analyzer;

import com.analyzer.model.WordStatistics;
import com.analyzer.service.TextAnalyzer;

import java.util.List;
import java.util.Set;

public class TextAnalyzerTest {

    public static void main(String[] args) {
        System.out.println("Running Text Analyzer Tests...\n");

        String sampleInput =
                "Java is a powerful programming language. Java is widely used for developing applications. Programming with Java is interesting and powerful.";

        TextAnalyzer analyzer = new TextAnalyzer(sampleInput);

        // 1. Unique Words
        Set<String> uniqueWords = analyzer.getUniqueWords();
        System.out.println("Unique Words: " + TextAnalyzer.formatWordList(uniqueWords));
        assertEquals(14, uniqueWords.size(), "Unique word count");
        assertTrue(uniqueWords.contains("java"), "Contains java");
        assertTrue(uniqueWords.contains("programming"), "Contains programming");

        // 2. Word Statistics
        WordStatistics stats = analyzer.getStatistics();
        System.out.println(stats);
        assertEquals(20, stats.getTotalWords(), "Total words");
        assertEquals(14, stats.getUniqueWords(), "Unique words");
        assertEquals(6, stats.getDuplicateWords(), "Duplicate words");
        assertEquals("applications", stats.getLongestWord(), "Longest word");
        assertEquals("a", stats.getShortestWord(), "Shortest word");

        // 3. Search Word
        assertTrue(analyzer.containsWord("programming"), "Search programming");
        assertFalse(analyzer.containsWord("python"), "Search python");

        // 4. Alphabetical Range
        Set<String> wordsAtoM = analyzer.getWordsInRange('A', 'M');
        System.out.println("Range A to M: " + TextAnalyzer.formatWordList(wordsAtoM));
        assertTrue(wordsAtoM.contains("applications"), "Range contains applications");
        assertTrue(wordsAtoM.contains("language"), "Range contains language");
        assertFalse(wordsAtoM.contains("programming"), "Range does not contain programming");

        // 5. Starting Character
        Set<String> pWords = analyzer.getWordsStartingWith('p');
        System.out.println("Starts with p: " + TextAnalyzer.formatWordList(pWords));
        assertTrue(pWords.contains("powerful"), "Starts with p: powerful");

        // 6. Next / Previous
        String prevWord = analyzer.getPreviousLowerWord("java");
        String nextWord = analyzer.getNextHigherWord("java");
        System.out.printf("Word: java | Previous: %s | Next: %s%n", prevWord, nextWord);
        assertEquals("is", prevWord, "Previous word is 'is'");
        assertEquals("language", nextWord, "Next word is 'language'");

        // 7. Remove
        boolean removed = analyzer.removeWord("with");
        assertTrue(removed, "Remove with");
        assertEquals(13, analyzer.getUniqueWords().size(), "Count after removal");

        // 8. Reverse Order
        Set<String> reverseWords = analyzer.getWordsInReverseOrder();
        System.out.println("Reverse: " + TextAnalyzer.formatWordList(reverseWords));
        assertEquals("widely", reverseWords.iterator().next(), "First in reverse is widely");

        // 9. Palindromes
        List<String> palindromes = analyzer.getPalindromicWords();
        System.out.println("Palindromes: " + palindromes);
        assertTrue(palindromes.contains("a"), "Palindrome contains a");

        // 10. Length check
        List<String> longWords = analyzer.getWordsLongerThan(7);
        assertTrue(longWords.contains("applications"), "Long word check");

        // 11. Differ by one char
        analyzer.appendParagraph("cat bat hat mat dog");
        List<String> oneCharDiff = analyzer.getWordsDifferingByOneChar("cat");
        System.out.println("Differ from cat by 1 char: " + oneCharDiff);
        assertTrue(oneCharDiff.contains("bat"), "Contains bat");

        // 12. Consecutive sequence
        List<String> seq = analyzer.getLongestConsecutiveAlphabeticalSequence();
        System.out.println("Consecutive sequence: " + TextAnalyzer.formatWordList(seq));
        assertFalse(seq.isEmpty(), "Sequence not empty");

        // 13. Append
        analyzer.appendParagraph("Java is powerful and simple.");
        assertTrue(analyzer.containsWord("simple"), "Contains new word simple");

        System.out.println("\nAll tests passed successfully.");
    }

    private static void assertEquals(Object expected, Object actual, String description) {
        if (!expected.equals(actual)) {
            System.err.printf("Failed: %s (Expected: %s, Actual: %s)%n", description, expected, actual);
            throw new AssertionError(description);
        } else {
            System.out.println("Passed: " + description);
        }
    }

    private static void assertTrue(boolean condition, String description) {
        if (!condition) {
            System.err.println("Failed: " + description);
            throw new AssertionError(description);
        } else {
            System.out.println("Passed: " + description);
        }
    }

    private static void assertFalse(boolean condition, String description) {
        if (condition) {
            System.err.println("Failed: " + description);
            throw new AssertionError(description);
        } else {
            System.out.println("Passed: " + description);
        }
    }
}
