import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class ReadFile {
    public static void main(String[] args) throws IOException {
        String fileName = "message.txt";
        BufferedReader reader = new BufferedReader(new FileReader(fileName));

            // Original code: reads and prints the file one line at a time.
            // String line = reader.readLine();
            // while (line != null) {
            //     System.out.println(line);
            // }

            // Previous code: reads and prints paras separated by blank lines.
            // String line = reader.readLine();
            // StringBuilder para = new StringBuilder();
            // while (line != null) {
            //     if (line.isBlank()) {
            //         if (para.length() > 0) {
            //             System.out.println(para);
            //             System.out.println();
            //             para.setLength(0);
            //         }
            //     } else {
            //         para.append(line).append(" ");
            //     }
            // }
            // if (para.length() > 0) {
            //     System.out.println(para);
            // }

            // Previous code: counts all sentences in the file.
            // int sentenceCount = 0;
            // String line = reader.readLine();
            // while (line != null) {
            //     String[] sentences = line.trim().split("[.!?]+");
            //     for (String sentence : sentences) {
            //         if (!sentence.isBlank()) {
            //             sentenceCount++;
            //         }
            //     }
            // }
            // System.out.println("Total sentences: " + sentenceCount);

            // Previous code: counts all words in the file.
            // int wordCount = 0;
            // String line = reader.readLine();
            // while (line != null) {
            //     String[] words = line.trim().split("\\s+");
            //     for (String word : words) {
            //         if (!word.isEmpty()) {
            //             wordCount++;
            //         }
            //     }
            // }
            // System.out.println("Total words: " + wordCount);

            // Previous code: counts every character, including spaces and line breaks.
            // int characterCount = 0;
            // while (reader.read() != -1) {
            //     characterCount++;
            // }
            // System.out.println("Total characters: " + characterCount);

            // Previous code: counts how many times the exact word "Java" appears.
            // int javaCount = 0;
            // String line = reader.readLine();
            // while (line != null) {
            //     String[] words = line.split("\\W+");
            //     for (String word : words) {
            //         if (word.equals("Java")) {
            //             javaCount++;
            //         }
            //     }
            // }
            // System.out.println("Java appears: " + javaCount + " times");

            // Previous code: finds the longest word in the file.
            // String longestWord = "";
            // String line = reader.readLine();
            // while (line != null) {
            //     String[] words = line.split("\\W+");
            //     for (String word : words) {
            //         if (word.length() > longestWord.length()) {
            //             longestWord = word;
            //         }
            //     }
            // }
            // System.out.println("Longest word: " + longestWord);


            // Previous code: counts every line, including blank lines.
            // int lineCount = 0;

            // while (reader.readLine() != null) {
            //     lineCount++;
            // }

            // System.out.println("Total lines: " + lineCount);

            // Previous code: sorts and prints words from shortest to longest.
            // List<String> words = new ArrayList<>();
            // String line = reader.readLine();
            // while (line != null) {
            //     String[] lineWords = line.split("\\W+");
            //     for (String word : lineWords) {
            //         if (!word.isEmpty()) {
            //             words.add(word);
            //         }
            //     }
            //     line = reader.readLine();
            // }
            // words.sort((first, second) -> first.length() - second.length());
            // for (String word : words) {
            //     System.out.println(word);
            // }

            // Current code: counts the frequency of every word.
            Map<String, Integer> freq = new HashMap<>();
            String line = reader.readLine();
            while (line != null) {
                String[] words = line.toLowerCase().split("\\W+");
                for (String word : words) {
                    if (!word.isEmpty()) {
                        freq.put(word, freq.getOrDefault(word, 0) + 1);
                    }
                }
            }
            for (String word : freq.keySet()) {
                System.out.println(word + " : " + freq.get(word));
            }

        reader.close();
    }
}
