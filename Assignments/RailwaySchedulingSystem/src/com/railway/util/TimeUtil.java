package com.railway.util;

/**
 * Utility class for HHMM time format validation, parsing, conversion,
 * and time-interval arithmetic.
 */
public final class TimeUtil {

    private TimeUtil() {
        // Utility class
    }

    /**
     * Validates whether a number represents a valid HHMM time (0000 to 2359).
     */
    public static boolean isValidHHMM(int hhmm) {
        if (hhmm < 0 || hhmm > 2359) {
            return false;
        }
        int hours = hhmm / 100;
        int minutes = hhmm % 100;
        return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60;
    }

    /**
     * Converts HHMM format to total minutes elapsed since midnight (00:00).
     */
    public static int toMinutes(int hhmm) {
        if (!isValidHHMM(hhmm)) {
            throw new IllegalArgumentException("Invalid HHMM time: " + hhmm);
        }
        return (hhmm / 100) * 60 + (hhmm % 100);
    }

    /**
     * Converts total minutes elapsed since midnight back to HHMM integer format.
     */
    public static int fromMinutes(int totalMinutes) {
        int normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440;
        int hours = normalizedMinutes / 60;
        int minutes = normalizedMinutes % 60;
        return hours * 100 + minutes;
    }

    /**
     * Adds minutes to an HHMM time and returns the new HHMM time.
     */
    public static int addMinutes(int hhmm, int minutesToAdd) {
        int currentMinutes = toMinutes(hhmm);
        return fromMinutes(currentMinutes + minutesToAdd);
    }

    /**
     * Formats an integer HHMM to standard 4-digit String representation "HH:mm".
     */
    public static String formatTimeWithColon(int hhmm) {
        return String.format("%02d:%02d", hhmm / 100, hhmm % 100);
    }

    /**
     * Formats an integer HHMM to standard 4-digit String representation "HHMM".
     */
    public static String formatHHMM(int hhmm) {
        return String.format("%04d", hhmm);
    }

    /**
     * Checks if arrival and departure times form a valid scheduled interval (arrival < departure).
     */
    public static boolean isValidScheduleInterval(int arrival, int departure) {
        return isValidHHMM(arrival) && isValidHHMM(departure) && arrival < departure;
    }

    /**
     * Checks if two time intervals [arr1, dep1) and [arr2, dep2) overlap.
     * Touching boundaries (e.g. dep1 == arr2) are NOT considered conflicts.
     */
    public static boolean doIntervalsOverlap(int arr1, int dep1, int arr2, int dep2) {
        int start1 = toMinutes(arr1);
        int end1 = toMinutes(dep1);
        int start2 = toMinutes(arr2);
        int end2 = toMinutes(dep2);
        return Math.max(start1, start2) < Math.min(end1, end2);
    }
}
