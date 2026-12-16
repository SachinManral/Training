package com.railway.model;

/**
 * Lifecycle statuses of a train at the station:
 * Scheduled, Delayed, Cancelled, Departed
 */
public enum TrainStatus {
    SCHEDULED("Scheduled"),
    DELAYED("Delayed"),
    CANCELLED("Cancelled"),
    DEPARTED("Departed");

    private final String displayName;

    TrainStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    @Override
    public String toString() {
        return displayName;
    }
}
