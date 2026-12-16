package com.visitor;

import com.visitor.service.VisitorTracker;

import java.util.List;
import java.util.Scanner;

public class Main {

    private static final String DEFAULT_SAMPLE = "101 105 102 101 108 105 110";

    public static void main(String[] args) {
        VisitorTracker tracker = new VisitorTracker();
        Scanner scanner = new Scanner(System.in);

        System.out.println("Visitor Tracking System");
        System.out.println("Loading sample visitors: " + DEFAULT_SAMPLE);
        tracker.recordMultiple(DEFAULT_SAMPLE);
        System.out.println("Current visitors: " + tracker.formatVisitorList());

        boolean running = true;
        while (running) {
            printMenu();
            System.out.print("Enter choice (0-9): ");
            String input = scanner.nextLine().trim();

            if (input.isEmpty()) {
                continue;
            }

            try {
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1 -> handleRecordSingleVisitor(tracker, scanner);
                    case 2 -> handleRecordMultipleVisitors(tracker, scanner);
                    case 3 -> handleDisplayVisitors(tracker);
                    case 4 -> handleCheckVisitor(tracker, scanner);
                    case 5 -> handleRemoveVisitor(tracker, scanner);
                    case 6 -> handleTotalVisitors(tracker);
                    case 7 -> handleDemonstrateReinsertion(tracker, scanner);
                    case 8 -> handleClearRecords(tracker);
                    case 9 -> {
                        System.out.println("\nResetting sample visitors...");
                        tracker.clearRecords();
                        tracker.recordMultiple(DEFAULT_SAMPLE);
                        System.out.println("Visitors: " + tracker.formatVisitorList());
                    }
                    case 0 -> {
                        System.out.println("Exiting program.");
                        running = false;
                    }
                    default -> System.out.println("Invalid option. Try again.");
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
        System.out.println("1. Record Single Visitor");
        System.out.println("2. Record Multiple Visitors");
        System.out.println("3. Display All Unique Visitors");
        System.out.println("4. Search Visitor ID");
        System.out.println("5. Remove Visitor ID");
        System.out.println("6. Total Visitors Count");
        System.out.println("7. Test Re-insertion Order");
        System.out.println("8. Clear All Records");
        System.out.println("9. Reload Sample Visitors");
        System.out.println("0. Exit");
    }

    private static void handleRecordSingleVisitor(VisitorTracker tracker, Scanner scanner) {
        System.out.println("\nRecord Visitor:");
        try {
            System.out.print("Enter Visitor ID: ");
            int id = Integer.parseInt(scanner.nextLine().trim());
            boolean added = tracker.recordVisitor(id);
            if (added) {
                System.out.printf("Visitor %d recorded (First visit).%n", id);
            } else {
                System.out.printf("Visitor %d already exists. Duplicate ignored.%n", id);
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a numeric ID.");
        }
    }

    private static void handleRecordMultipleVisitors(VisitorTracker tracker, Scanner scanner) {
        System.out.println("\nRecord Multiple Visitors:");
        System.out.print("Enter IDs separated by space: ");
        String line = scanner.nextLine().trim();
        int added = tracker.recordMultiple(line);
        System.out.printf("Added %d new unique visitor(s).%n", added);
        System.out.println("Current visitors: " + tracker.formatVisitorList());
    }

    private static void handleDisplayVisitors(VisitorTracker tracker) {
        System.out.println("\nUnique Visitors (First-Visit Order):");
        System.out.println("Unique Visitors: " + tracker.formatVisitorList());
    }

    private static void handleCheckVisitor(VisitorTracker tracker, Scanner scanner) {
        System.out.println("\nSearch Visitor:");
        try {
            System.out.print("Enter Visitor ID: ");
            int id = Integer.parseInt(scanner.nextLine().trim());
            if (tracker.hasVisited(id)) {
                System.out.println("Visitor has already visited the website.");
            } else {
                System.out.println("Visitor has NOT visited the website yet.");
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a numeric ID.");
        }
    }

    private static void handleRemoveVisitor(VisitorTracker tracker, Scanner scanner) {
        System.out.println("\nRemove Visitor:");
        try {
            System.out.print("Enter Visitor ID to remove: ");
            int id = Integer.parseInt(scanner.nextLine().trim());
            boolean removed = tracker.removeVisitor(id);
            if (removed) {
                System.out.println("Visitor removed successfully.");
                System.out.println("Updated Visitor List: " + tracker.formatVisitorList());
            } else {
                System.out.printf("Visitor %d not found.%n", id);
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a numeric ID.");
        }
    }

    private static void handleTotalVisitors(VisitorTracker tracker) {
        System.out.println("\nTotal Unique Visitors: " + tracker.getTotalVisitors());
        System.out.println("Is Empty: " + (tracker.isEmpty() ? "Yes" : "No"));
    }

    private static void handleDemonstrateReinsertion(VisitorTracker tracker, Scanner scanner) {
        System.out.println("\nRe-insertion Test:");
        System.out.print("Enter Visitor ID to test (default 105): ");
        String line = scanner.nextLine().trim();
        int id = line.isEmpty() ? 105 : Integer.parseInt(line);

        List<String> log = tracker.demonstrateReinsertion(id);
        for (String step : log) {
            System.out.println(step);
        }
    }

    private static void handleClearRecords(VisitorTracker tracker) {
        tracker.clearRecords();
        System.out.println("\nAll records cleared.");
        System.out.println("Total Unique Visitors: " + tracker.getTotalVisitors());
    }
}
