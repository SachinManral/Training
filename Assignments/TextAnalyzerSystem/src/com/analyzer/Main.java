package com.analyzer;

import com.analyzer.model.WordStatistics;
import com.analyzer.service.TextAnalyzer;

import java.util.List;
import java.util.Scanner;
import java.util.Set;

public class Main {

    private static final String DEFAULT_SAMPLE =
            "Java is a powerful programming language. Java is widely used for developing applications. Programming with Java is interesting and powerful.";

    public static void main(String[] args) {
        TextAnalyzer analyzer = new TextAnalyzer(DEFAULT_SAMPLE);
        Scanner scanner = new Scanner(System.in);

        System.out.println("Text Analyzer");
        System.out.println("Sample text loaded:");
        System.out.println("\"" + DEFAULT_SAMPLE + "\"");

        boolean running = true;
        while (running) {
            printMenu();
            System.out.print("Enter choice (0-15): ");
            String input = scanner.nextLine().trim();

            if (input.isEmpty()) {
                continue;
            }

            try {
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1 -> handleEnterNewParagraph(analyzer, scanner);
                    case 2 -> handleDisplayUniqueWords(analyzer);
                    case 3 -> handleDisplayStatistics(analyzer);
                    case 4 -> handleSearchWord(analyzer, scanner);
                    case 5 -> handleAlphabeticalRange(analyzer, scanner);
                    case 6 -> handleStartingCharacter(analyzer, scanner);
                    case 7 -> handleNextPreviousWords(analyzer, scanner);
                    case 8 -> handleRemoveWord(analyzer, scanner);
                    case 9 -> handleReverseAlphabetical(analyzer);
                    case 10 -> handlePalindromes(analyzer);
                    case 11 -> handleWordsLongerThan(analyzer, scanner);
                    case 12 -> handleDifferByOneChar(analyzer, scanner);
                    case 13 -> handleConsecutiveAlphabeticalSequence(analyzer);
                    case 14 -> handleAppendParagraph(analyzer, scanner);
                    case 15 -> {
                        System.out.println("\nResetting to sample text...");
                        analyzer.processParagraph(DEFAULT_SAMPLE);
                        System.out.println("Done.");
                    }
                    case 0 -> {
                        System.out.println("Exiting program.");
                        running = false;
                    }
                    default -> System.out.println("Invalid choice. Try again.");
                }
            } catch (NumberFormatException e) {
                System.out.println("Please enter a valid number.");
            } catch (Exception e) {
                System.out.println("Error: " + e.getMessage());
            }
        }
        scanner.close();
    }

    private static void printMenu() {
        System.out.println("\nMenu Options:");
        System.out.println("1. Enter New Paragraph");
        System.out.println("2. View Unique Words (Alphabetical)");
        System.out.println("3. View Word Statistics");
        System.out.println("4. Search Word");
        System.out.println("5. Words Within Alphabetical Range");
        System.out.println("6. Words Starting With Character");
        System.out.println("7. Find Next and Previous Words");
        System.out.println("8. Remove a Word");
        System.out.println("9. Words in Reverse Order");
        System.out.println("10. Find Palindromic Words");
        System.out.println("11. Words Longer Than Length");
        System.out.println("12. Words Differing by One Character");
        System.out.println("13. Longest Consecutive Alphabetical Sequence");
        System.out.println("14. Append Another Paragraph");
        System.out.println("15. Reload Default Sample");
        System.out.println("0. Exit");
    }

    private static void handleEnterNewParagraph(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nEnter paragraph:");
        String para = scanner.nextLine().trim();
        if (para.isEmpty()) {
            System.out.println("Empty input. No changes made.");
            return;
        }
        analyzer.processParagraph(para);
        System.out.println("Processed. Total unique words: " + analyzer.getUniqueWords().size());
    }

    private static void handleDisplayUniqueWords(TextAnalyzer analyzer) {
        System.out.println("\nUnique Words (Alphabetical Order):");
        Set<String> words = analyzer.getUniqueWords();
        if (words.isEmpty()) {
            System.out.println("No words stored.");
        } else {
            System.out.println(TextAnalyzer.formatWordList(words));
        }
    }

    private static void handleDisplayStatistics(TextAnalyzer analyzer) {
        System.out.println("\nWord Statistics:");
        WordStatistics stats = analyzer.getStatistics();
        System.out.println(stats);
    }

    private static void handleSearchWord(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nSearch Word:");
        System.out.print("Enter word to search: ");
        String word = scanner.nextLine().trim();
        if (analyzer.containsWord(word)) {
            System.out.println("Word Found!");
        } else {
            System.out.println("Word Not Found in text.");
        }
    }

    private static void handleAlphabeticalRange(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nWords Within Alphabetical Range:");
        try {
            System.out.print("Enter Starting Character: ");
            String startStr = scanner.nextLine().trim();
            System.out.print("Enter Ending Character: ");
            String endStr = scanner.nextLine().trim();

            if (startStr.isEmpty() || endStr.isEmpty()) {
                System.out.println("Character cannot be blank.");
                return;
            }

            char startChar = startStr.charAt(0);
            char endChar = endStr.charAt(0);

            Set<String> words = analyzer.getWordsInRange(startChar, endChar);
            System.out.printf("Words Starting Between %c and %c:%n",
                    Character.toUpperCase(startChar), Character.toUpperCase(endChar));
            if (words.isEmpty()) {
                System.out.println("No words found.");
            } else {
                System.out.println(TextAnalyzer.formatWordList(words));
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleStartingCharacter(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nWords Starting With Character:");
        System.out.print("Enter character: ");
        String str = scanner.nextLine().trim();
        if (str.isEmpty()) {
            System.out.println("Input cannot be empty.");
            return;
        }

        char ch = str.charAt(0);
        Set<String> words = analyzer.getWordsStartingWith(ch);
        System.out.printf("Words starting with '%c':%n", Character.toLowerCase(ch));
        if (words.isEmpty()) {
            System.out.println("None found.");
        } else {
            System.out.println(TextAnalyzer.formatWordList(words));
        }
    }

    private static void handleNextPreviousWords(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nNext and Previous Words:");
        System.out.print("Enter Word: ");
        String word = scanner.nextLine().trim();

        String prev = analyzer.getPreviousLowerWord(word);
        String next = analyzer.getNextHigherWord(word);

        System.out.println("Previous Word: " + (prev != null ? prev : "(None)"));
        System.out.println("Next Word:     " + (next != null ? next : "(None)"));
    }

    private static void handleRemoveWord(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nRemove Word:");
        System.out.print("Enter word to remove: ");
        String word = scanner.nextLine().trim();

        boolean removed = analyzer.removeWord(word);
        if (removed) {
            System.out.printf("'%s' removed.%n", word.toLowerCase());
        } else {
            System.out.printf("'%s' not found.%n", word);
        }
    }

    private static void handleReverseAlphabetical(TextAnalyzer analyzer) {
        System.out.println("\nReverse Alphabetical Order:");
        Set<String> rev = analyzer.getWordsInReverseOrder();
        if (rev.isEmpty()) {
            System.out.println("No words stored.");
        } else {
            System.out.println(TextAnalyzer.formatWordList(rev));
        }
    }

    private static void handlePalindromes(TextAnalyzer analyzer) {
        System.out.println("\nPalindromic Words:");
        List<String> palindromes = analyzer.getPalindromicWords();
        if (palindromes.isEmpty()) {
            System.out.println("None found.");
        } else {
            System.out.println(TextAnalyzer.formatWordList(palindromes));
        }
    }

    private static void handleWordsLongerThan(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nWords Longer Than Length:");
        try {
            System.out.print("Enter minimum length: ");
            int minLen = Integer.parseInt(scanner.nextLine().trim());
            List<String> words = analyzer.getWordsLongerThan(minLen);
            System.out.printf("Words with length > %d:%n", minLen);
            if (words.isEmpty()) {
                System.out.println("None found.");
            } else {
                System.out.println(TextAnalyzer.formatWordList(words));
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid integer.");
        }
    }

    private static void handleDifferByOneChar(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nWords Differing by One Character:");
        System.out.print("Enter word: ");
        String target = scanner.nextLine().trim();

        List<String> matches = analyzer.getWordsDifferingByOneChar(target);
        System.out.printf("Words differing from '%s' by 1 character:%n", target);
        if (matches.isEmpty()) {
            System.out.println("None found.");
        } else {
            System.out.println(TextAnalyzer.formatWordList(matches));
        }
    }

    private static void handleConsecutiveAlphabeticalSequence(TextAnalyzer analyzer) {
        System.out.println("\nConsecutive Alphabetical Sequence:");
        List<String> seq = analyzer.getLongestConsecutiveAlphabeticalSequence();
        if (seq.isEmpty()) {
            System.out.println("None found.");
        } else {
            System.out.printf("Sequence (%d words):%n", seq.size());
            System.out.println(TextAnalyzer.formatWordList(seq));
        }
    }

    private static void handleAppendParagraph(TextAnalyzer analyzer, Scanner scanner) {
        System.out.println("\nAppend Paragraph:");
        System.out.println("Enter text to append:");
        String para = scanner.nextLine().trim();
        if (para.isEmpty()) {
            System.out.println("No input provided.");
            return;
        }
        int beforeCount = analyzer.getUniqueWords().size();
        analyzer.appendParagraph(para);
        int afterCount = analyzer.getUniqueWords().size();
        System.out.printf("Added %d new word(s). Total unique: %d%n", (afterCount - beforeCount), afterCount);
    }
}
