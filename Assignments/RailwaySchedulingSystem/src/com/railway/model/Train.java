package com.railway.model;

import com.railway.util.TimeUtil;
import java.util.Objects;

/**
 * Represents a train passing through or terminating/originating at the railway station.
 */
public class Train implements Comparable<Train> {
    private final int trainNumber;
    private String trainName;
    private int arrivalTime;     // HHMM format
    private int departureTime;   // HHMM format
    private int platformNumber;  // Assigned platform (e.g. 1, 2, 3)
    private Priority priority;   // High (1), Medium (2), Normal (3)
    private TrainStatus status;  // Scheduled, Delayed, Cancelled, Departed

    public Train(int trainNumber, String trainName, int arrivalTime, int departureTime,
                 int platformNumber, Priority priority, TrainStatus status) {
        if (!TimeUtil.isValidScheduleInterval(arrivalTime, departureTime)) {
            throw new IllegalArgumentException(String.format(
                "Invalid arrival (%s) or departure (%s) time. Departure must be after arrival.",
                TimeUtil.formatHHMM(arrivalTime), TimeUtil.formatHHMM(departureTime)));
        }
        this.trainNumber = trainNumber;
        this.trainName = Objects.requireNonNull(trainName, "Train name cannot be null").trim();
        this.arrivalTime = arrivalTime;
        this.departureTime = departureTime;
        this.platformNumber = platformNumber;
        this.priority = Objects.requireNonNull(priority, "Priority cannot be null");
        this.status = Objects.requireNonNull(status, "Status cannot be null");
    }

    public Train(int trainNumber, String trainName, int arrivalTime, int departureTime,
                 int platformNumber, Priority priority) {
        this(trainNumber, trainName, arrivalTime, departureTime, platformNumber, priority, TrainStatus.SCHEDULED);
    }

    // Getters and Setters
    public int getTrainNumber() {
        return trainNumber;
    }

    public String getTrainName() {
        return trainName;
    }

    public void setTrainName(String trainName) {
        this.trainName = trainName;
    }

    public int getArrivalTime() {
        return arrivalTime;
    }

    public void setArrivalTime(int arrivalTime) {
        this.arrivalTime = arrivalTime;
    }

    public int getDepartureTime() {
        return departureTime;
    }

    public void setDepartureTime(int departureTime) {
        this.departureTime = departureTime;
    }

    public int getPlatformNumber() {
        return platformNumber;
    }

    public void setPlatformNumber(int platformNumber) {
        this.platformNumber = platformNumber;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public TrainStatus getStatus() {
        return status;
    }

    public void setStatus(TrainStatus status) {
        this.status = status;
    }

    /**
     * Dwell duration at the station in minutes.
     */
    public int getDwellTimeMinutes() {
        return TimeUtil.toMinutes(departureTime) - TimeUtil.toMinutes(arrivalTime);
    }

    /**
     * Natural ordering: Chronological order of arrival time, then by train number.
     */
    @Override
    public int compareTo(Train other) {
        int cmp = Integer.compare(this.arrivalTime, other.arrivalTime);
        if (cmp != 0) {
            return cmp;
        }
        return Integer.compare(this.trainNumber, other.trainNumber);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Train other)) return false;
        return trainNumber == other.trainNumber;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(trainNumber);
    }

    @Override
    public String toString() {
        return String.format(
            "Train Number: %d\nTrain Name: %s\nArrival Time: %s\nDeparture Time: %s\nPlatform: %d\nPriority: %s\nStatus: %s",
            trainNumber, trainName, TimeUtil.formatHHMM(arrivalTime),
            TimeUtil.formatHHMM(departureTime), platformNumber, priority.getDescription(), status.getDisplayName()
        );
    }

    /**
     * Helper for tabular output.
     */
    public String toTableRow() {
        return String.format("| %-8d | %-20s | %-7s | %-9s | %-8d | %-8s | %-10s |",
            trainNumber,
            trainName.length() > 20 ? trainName.substring(0, 17) + "..." : trainName,
            TimeUtil.formatHHMM(arrivalTime),
            TimeUtil.formatHHMM(departureTime),
            platformNumber,
            priority.getDescription(),
            status.getDisplayName()
        );
    }
}
