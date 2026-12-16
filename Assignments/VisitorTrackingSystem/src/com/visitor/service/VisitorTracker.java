package com.visitor.service;

import java.util.*;

/**
 * Service to track unique website visitors preserving their initial visit order
 * using Java's LinkedHashSet collection.
 */
public class VisitorTracker {

    // LinkedHashSet maintains uniqueness while preserving insertion order
    private final LinkedHashSet<Integer> visitors = new LinkedHashSet<>();

    public VisitorTracker() {
    }

    public VisitorTracker(Collection<Integer> initialIds) {
        if (initialIds != null) {
            for (Integer id : initialIds) {
                recordVisitor(id);
            }
        }
    }

    /**
     * Records a visitor visit.
     * Returns true if this was their first visit, or false if they have already visited.
     */
    public synchronized boolean recordVisitor(int visitorId) {
        return visitors.add(visitorId);
    }

    /**
     * Records multiple visitor IDs from a space-separated or comma-separated string.
     */
    public synchronized int recordMultiple(String input) {
        if (input == null || input.trim().isEmpty()) {
            return 0;
        }
        String[] tokens = input.trim().split("[,\\s]+");
        int newCount = 0;
        for (String token : tokens) {
            try {
                int id = Integer.parseInt(token.trim());
                if (recordVisitor(id)) {
                    newCount++;
                }
            } catch (NumberFormatException ignored) {
                // Ignore non-numeric tokens
            }
        }
        return newCount;
    }

    /**
     * Returns all unique visitors in the exact order they first visited.
     */
    public Set<Integer> getAllVisitors() {
        return Collections.unmodifiableSet(visitors);
    }

    /**
     * Checks if a visitor has already visited the website.
     */
    public boolean hasVisited(int visitorId) {
        return visitors.contains(visitorId);
    }

    /**
     * Removes a particular visitor ID from the records.
     * Returns true if the visitor existed and was removed, false otherwise.
     */
    public synchronized boolean removeVisitor(int visitorId) {
        return visitors.remove(visitorId);
    }

    /**
     * Returns the total count of unique visitors.
     */
    public int getTotalVisitors() {
        return visitors.size();
    }

    /**
     * Checks whether the visitor collection is empty.
     */
    public boolean isEmpty() {
        return visitors.isEmpty();
    }

    /**
     * Clears all visitor records from the collection.
     */
    public synchronized void clearRecords() {
        visitors.clear();
    }

    /**
     * Demonstrates re-insertion behavior of LinkedHashSet:
     * Removing an existing visitor and inserting them again moves them to the end
     * of the collection, as it is considered a new insertion.
     */
    public synchronized List<String> demonstrateReinsertion(int visitorId) {
        List<String> log = new ArrayList<>();
        if (!visitors.contains(visitorId)) {
            log.add("Visitor " + visitorId + " was not in the collection. Adding for demonstration.");
            visitors.add(visitorId);
        }

        log.add("Initial List: " + formatVisitorList());
        log.add("Removing Visitor " + visitorId + "...");
        visitors.remove(visitorId);
        log.add("List after removal: " + formatVisitorList());

        log.add("Re-inserting Visitor " + visitorId + "...");
        visitors.add(visitorId);
        log.add("List after re-insertion: " + formatVisitorList());
        log.add("Observation: Visitor " + visitorId + " now appears at the end of the collection because it is a new insertion after removal.");

        return log;
    }

    /**
     * Formats the visitors collection as a clean space-separated string.
     */
    public String formatVisitorList() {
        if (visitors.isEmpty()) {
            return "(No visitors recorded)";
        }
        StringJoiner sj = new StringJoiner(" ");
        for (int id : visitors) {
            sj.add(String.valueOf(id));
        }
        return sj.toString();
    }
}
