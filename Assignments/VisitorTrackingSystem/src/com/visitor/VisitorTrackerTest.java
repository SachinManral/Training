package com.visitor;

import com.visitor.service.VisitorTracker;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class VisitorTrackerTest {

    public static void main(String[] args) {
        System.out.println("Running Visitor Tracker Tests...\n");
        VisitorTracker tracker = new VisitorTracker();

        // 1. Batch recording
        String sampleInput = "101 105 102 101 108 105 110";
        int newVisitors = tracker.recordMultiple(sampleInput);
        assertEquals(5, newVisitors, "Unique visitors out of 7 entries");

        // 2. Display order
        String formatted = tracker.formatVisitorList();
        System.out.println("Unique Visitors: " + formatted);
        assertEquals("101 105 102 108 110", formatted, "Expected order");

        Set<Integer> visitorSet = tracker.getAllVisitors();
        List<Integer> visitorList = new ArrayList<>(visitorSet);
        assertEquals(101, visitorList.get(0), "First visitor is 101");
        assertEquals(105, visitorList.get(1), "Second visitor is 105");
        assertEquals(102, visitorList.get(2), "Third visitor is 102");
        assertEquals(108, visitorList.get(3), "Fourth visitor is 108");
        assertEquals(110, visitorList.get(4), "Fifth visitor is 110");

        // 3. Search
        assertTrue(tracker.hasVisited(105), "Visitor 105 visited");
        assertFalse(tracker.hasVisited(999), "Visitor 999 did not visit");

        // 4. Remove
        boolean removed102 = tracker.removeVisitor(102);
        assertTrue(removed102, "Remove 102");
        assertEquals("101 105 108 110", tracker.formatVisitorList(), "List after removing 102");

        // 5. Total count
        assertEquals(4, tracker.getTotalVisitors(), "Total count is 4");
        assertFalse(tracker.isEmpty(), "Tracker not empty");

        // 6. Re-insertion
        List<String> demoLogs = tracker.demonstrateReinsertion(105);
        for (String log : demoLogs) {
            System.out.println(log);
        }
        assertEquals("101 108 110 105", tracker.formatVisitorList(), "105 at end after re-insertion");

        // 7. Clear
        tracker.clearRecords();
        assertEquals(0, tracker.getTotalVisitors(), "Count is 0 after clear");
        assertTrue(tracker.isEmpty(), "Empty after clear");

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
