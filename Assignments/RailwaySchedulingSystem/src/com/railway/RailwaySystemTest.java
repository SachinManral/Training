package com.railway;

import com.railway.model.Priority;
import com.railway.model.Train;
import com.railway.model.TrainStatus;
import com.railway.service.RailwayStationManager;
import com.railway.util.TimeUtil;

import java.util.List;
import java.util.Map;

public class RailwaySystemTest {

    public static void main(String[] args) {
        System.out.println("Running Railway System Tests...\n");

        RailwayStationManager manager = new RailwayStationManager(3);

        // 1. Register sample trains
        manager.loadSampleData();

        // Conflict check
        Train conflictingTrain = new Train(99999, "Conflict Express", 805, 820, 1, Priority.HIGH);
        boolean registered = manager.registerTrain(conflictingTrain);
        assertFalse(registered, "Overlapping slot on Platform 1 rejected");

        // Invalid time check
        try {
            new Train(88888, "Invalid Express", 900, 830, 2, Priority.NORMAL);
            System.err.println("Failed: Invalid schedule interval was not rejected.");
        } catch (IllegalArgumentException e) {
            System.out.println("Passed: Caught expected validation error -> " + e.getMessage());
        }

        // 2. Complete Schedule
        manager.printCompleteSchedule();
        List<Train> schedule = manager.getCompleteSchedule();
        assertEquals(6, schedule.size(), "Complete schedule count");
        assertEquals(12001, schedule.get(0).getTrainNumber(), "First train is 12001");

        // 3. Next Arriving Train
        Train nextTrain = manager.findNextArrivingTrain(840);
        assertNotNull(nextTrain, "Next arriving train after 0840 exists");
        assertEquals(12625, nextTrain.getTrainNumber(), "Should be Kerala Express (12625)");
        assertEquals(900, nextTrain.getArrivalTime(), "Should arrive at 0900");

        // 4. Time Interval Query
        List<Train> intervalTrains = manager.findTrainsInInterval(800, 915);
        assertEquals(3, intervalTrains.size(), "Arrivals in [0800, 0915]");

        // 5. Platform Management
        List<Train> plat1Trains = manager.getTrainsOnPlatform(1);
        assertEquals(3, plat1Trains.size(), "Platform 1 count");
        Map<Integer, Integer> platCounts = manager.getPlatformTrainCounts();
        System.out.println("Platform counts: " + platCounts);
        Train nextOnPlat1 = manager.findNextTrainOnPlatform(1, 830);
        assertEquals(12625, nextOnPlat1.getTrainNumber(), "Next train on Platform 1 after 0830");

        // 6. Rescheduling
        boolean rescheduled = manager.rescheduleTrain(12801, 1100, 1115);
        assertTrue(rescheduled, "Reschedule without conflict");
        assertEquals(1100, manager.getTrain(12801).getArrivalTime(), "New arrival time");

        // 7. Delays
        boolean delayed = manager.handleTrainDelay(12001, 10);
        assertTrue(delayed, "Delay application");
        Train delayedTrain = manager.getTrain(12001);
        assertEquals(810, delayedTrain.getArrivalTime(), "Updated arrival after delay");
        assertEquals(825, delayedTrain.getDepartureTime(), "Updated departure after delay");
        assertEquals(TrainStatus.DELAYED, delayedTrain.getStatus(), "Updated status to DELAYED");

        // 8. Cancellation
        boolean cancelled = manager.cancelTrain(12301);
        assertTrue(cancelled, "Train cancellation");
        assertEquals(TrainStatus.CANCELLED, manager.getTrain(12301).getStatus(), "Status cancelled");

        // 9. Platform Utilization
        manager.displayPlatformUtilization();

        // 10. Priority-based Display
        manager.printPrioritySchedule();

        // 11. Auto-allocate Platform
        Train newTrain = new Train(15000, "Vande Bharat", 815, 835, 1, Priority.HIGH);
        boolean autoAllocated = manager.autoAllocatePlatform(newTrain);
        assertTrue(autoAllocated, "Auto allocation on occupied platform");
        assertEquals(3, newTrain.getPlatformNumber(), "Auto allocated platform number");

        // 12. Overlap Detection
        List<String> overlaps = manager.detectOverlappingTrains();
        System.out.printf("Detected %d overlapping interval(s)%n", overlaps.size());

        // 13. Peak Hour Analysis
        manager.analyzePeakHour();

        // 14. Next Available Platform
        manager.findNextAvailablePlatform(835);

        // 15. Station Statistics
        manager.displayStatistics();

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

    private static void assertNotNull(Object obj, String description) {
        if (obj == null) {
            System.err.println("Failed: " + description);
            throw new AssertionError(description);
        } else {
            System.out.println("Passed: " + description);
        }
    }
}
