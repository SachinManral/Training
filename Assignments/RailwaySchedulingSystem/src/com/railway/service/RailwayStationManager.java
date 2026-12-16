package com.railway.service;

import com.railway.model.Priority;
import com.railway.model.Train;
import com.railway.model.TrainStatus;
import com.railway.util.TimeUtil;

import java.util.*;

/**
 * Core business logic and scheduling manager for the railway station.
 * Utilizes multiple TreeMap collections for ordering, grouping, and lookup.
 */
public class RailwayStationManager {

    private final int totalPlatforms;

    // Ordered by arrival time (HHMM)
    private final TreeMap<Integer, ArrayList<Train>> trainSchedule = new TreeMap<>();

    // Grouped by platform number
    private final TreeMap<Integer, ArrayList<Train>> platformSchedule = new TreeMap<>();

    // Grouped by priority level (1 = High, 2 = Medium, 3 = Normal)
    private final TreeMap<Integer, ArrayList<Train>> prioritySchedule = new TreeMap<>();

    // Quick lookup by unique train number
    private final TreeMap<Integer, Train> trainRegistry = new TreeMap<>();

    public RailwayStationManager(int totalPlatforms) {
        if (totalPlatforms <= 0) {
            throw new IllegalArgumentException("Total platforms must be at least 1.");
        }
        this.totalPlatforms = totalPlatforms;
        for (int p = 1; p <= totalPlatforms; p++) {
            platformSchedule.put(p, new ArrayList<>());
        }
        for (Priority priority : Priority.values()) {
            prioritySchedule.put(priority.getLevel(), new ArrayList<>());
        }
    }

    public int getTotalPlatforms() {
        return totalPlatforms;
    }

    /**
     * Registers a new train after validating timings, platform availability, and uniqueness.
     */
    public synchronized boolean registerTrain(Train train) {
        Objects.requireNonNull(train, "Train cannot be null");

        if (trainRegistry.containsKey(train.getTrainNumber())) {
            System.out.printf("Cannot register: Train %d already exists.%n", train.getTrainNumber());
            return false;
        }

        if (train.getPlatformNumber() < 1 || train.getPlatformNumber() > totalPlatforms) {
            System.out.printf("Invalid platform %d. Platform must be between 1 and %d.%n",
                    train.getPlatformNumber(), totalPlatforms);
            return false;
        }

        if (!TimeUtil.isValidScheduleInterval(train.getArrivalTime(), train.getDepartureTime())) {
            System.out.printf("Invalid schedule: Arrival (%s) must be before departure (%s).%n",
                    TimeUtil.formatHHMM(train.getArrivalTime()), TimeUtil.formatHHMM(train.getDepartureTime()));
            return false;
        }

        Train conflict = findConflictingTrain(train.getPlatformNumber(), train.getArrivalTime(),
                train.getDepartureTime(), -1);
        if (conflict != null) {
            System.out.printf("Platform %d is occupied during that time by Train %d (%s, %s - %s).%n",
                    train.getPlatformNumber(), conflict.getTrainNumber(), conflict.getTrainName(),
                    TimeUtil.formatHHMM(conflict.getArrivalTime()), TimeUtil.formatHHMM(conflict.getDepartureTime()));
            return false;
        }

        insertIntoCollections(train);
        System.out.printf("Registered Train %d (%s) on Platform %d.%n",
                train.getTrainNumber(), train.getTrainName(), train.getPlatformNumber());
        return true;
    }

    /**
     * Returns all trains in ascending order of arrival time.
     */
    public List<Train> getCompleteSchedule() {
        List<Train> result = new ArrayList<>();
        for (ArrayList<Train> list : trainSchedule.values()) {
            result.addAll(list);
        }
        return Collections.unmodifiableList(result);
    }

    public void printCompleteSchedule() {
        List<Train> list = getCompleteSchedule();
        if (list.isEmpty()) {
            System.out.println("The station schedule is currently empty.");
            return;
        }
        printTable(list, "TRAIN SCHEDULE (CHRONOLOGICAL ORDER)");
    }

    /**
     * Finds the next train arriving strictly after the given current time.
     */
    public Train findNextArrivingTrain(int currentTime) {
        if (!TimeUtil.isValidHHMM(currentTime)) {
            throw new IllegalArgumentException("Invalid current time: " + currentTime);
        }

        NavigableMap<Integer, ArrayList<Train>> laterArrivals = trainSchedule.tailMap(currentTime, false);
        for (ArrayList<Train> list : laterArrivals.values()) {
            for (Train train : list) {
                if (train.getStatus() != TrainStatus.CANCELLED && train.getStatus() != TrainStatus.DEPARTED) {
                    return train;
                }
            }
        }
        return null;
    }

    /**
     * Returns all trains scheduled to arrive within the given interval [startTime, endTime].
     */
    public List<Train> findTrainsInInterval(int startTime, int endTime) {
        if (!TimeUtil.isValidHHMM(startTime) || !TimeUtil.isValidHHMM(endTime)) {
            throw new IllegalArgumentException("Please provide valid HHMM times.");
        }
        if (startTime > endTime) {
            throw new IllegalArgumentException("Start time must not be later than end time.");
        }

        List<Train> result = new ArrayList<>();
        NavigableMap<Integer, ArrayList<Train>> subSchedule = trainSchedule.subMap(startTime, true, endTime, true);
        for (ArrayList<Train> list : subSchedule.values()) {
            result.addAll(list);
        }
        return Collections.unmodifiableList(result);
    }

    /**
     * Returns all scheduled trains on a given platform.
     */
    public List<Train> getTrainsOnPlatform(int platformNumber) {
        if (platformNumber < 1 || platformNumber > totalPlatforms) {
            return Collections.emptyList();
        }
        ArrayList<Train> list = platformSchedule.get(platformNumber);
        if (list == null) return Collections.emptyList();
        List<Train> sorted = new ArrayList<>(list);
        Collections.sort(sorted);
        return Collections.unmodifiableList(sorted);
    }

    /**
     * Finds the next train arriving at a specific platform after current time.
     */
    public Train findNextTrainOnPlatform(int platformNumber, int currentTime) {
        List<Train> trains = getTrainsOnPlatform(platformNumber);
        for (Train t : trains) {
            if (t.getArrivalTime() > currentTime &&
                t.getStatus() != TrainStatus.CANCELLED &&
                t.getStatus() != TrainStatus.DEPARTED) {
                return t;
            }
        }
        return null;
    }

    /**
     * Returns the count of active trains assigned to each platform.
     */
    public Map<Integer, Integer> getPlatformTrainCounts() {
        Map<Integer, Integer> counts = new LinkedHashMap<>();
        for (int p = 1; p <= totalPlatforms; p++) {
            ArrayList<Train> list = platformSchedule.get(p);
            int activeCount = 0;
            if (list != null) {
                for (Train t : list) {
                    if (t.getStatus() != TrainStatus.CANCELLED) {
                        activeCount++;
                    }
                }
            }
            counts.put(p, activeCount);
        }
        return counts;
    }

    /**
     * Reschedules a train to new arrival and departure times if no conflict exists.
     */
    public synchronized boolean rescheduleTrain(int trainNumber, int newArrival, int newDeparture) {
        Train train = trainRegistry.get(trainNumber);
        if (train == null) {
            System.out.printf("Train %d not found.%n", trainNumber);
            return false;
        }

        if (train.getStatus() == TrainStatus.CANCELLED) {
            System.out.printf("Train %d is cancelled and cannot be rescheduled.%n", trainNumber);
            return false;
        }

        if (!TimeUtil.isValidScheduleInterval(newArrival, newDeparture)) {
            System.out.println("Invalid timings. Arrival must be before departure.");
            return false;
        }

        Train conflict = findConflictingTrain(train.getPlatformNumber(), newArrival, newDeparture, trainNumber);
        if (conflict != null) {
            System.out.printf("Rescheduling rejected due to conflict on Platform %d with Train %d (%s, %s - %s).%n",
                    train.getPlatformNumber(), conflict.getTrainNumber(), conflict.getTrainName(),
                    TimeUtil.formatHHMM(conflict.getArrivalTime()), TimeUtil.formatHHMM(conflict.getDepartureTime()));
            return false;
        }

        removeFromArrivalSchedule(train);
        train.setArrivalTime(newArrival);
        train.setDepartureTime(newDeparture);

        trainSchedule.computeIfAbsent(newArrival, k -> new ArrayList<>()).add(train);
        Collections.sort(trainSchedule.get(newArrival));
        Collections.sort(platformSchedule.get(train.getPlatformNumber()));
        Collections.sort(prioritySchedule.get(train.getPriority().getLevel()));

        System.out.printf("Train %d rescheduled: New Arrival = %s, New Departure = %s.%n",
                trainNumber, TimeUtil.formatHHMM(newArrival), TimeUtil.formatHHMM(newDeparture));
        return true;
    }

    /**
     * Adds delay minutes to a train and checks platform availability.
     */
    public synchronized boolean handleTrainDelay(int trainNumber, int delayMinutes) {
        Train train = trainRegistry.get(trainNumber);
        if (train == null) {
            System.out.printf("Train %d not found.%n", trainNumber);
            return false;
        }

        if (train.getStatus() == TrainStatus.CANCELLED) {
            System.out.printf("Train %d is cancelled and cannot receive delays.%n", trainNumber);
            return false;
        }

        if (delayMinutes <= 0) {
            System.out.println("Delay duration must be greater than 0 minutes.");
            return false;
        }

        int newArrival = TimeUtil.addMinutes(train.getArrivalTime(), delayMinutes);
        int newDeparture = TimeUtil.addMinutes(train.getDepartureTime(), delayMinutes);

        Train conflict = findConflictingTrain(train.getPlatformNumber(), newArrival, newDeparture, trainNumber);
        if (conflict != null) {
            System.out.printf("Delay conflicts on Platform %d with Train %d (%s).%n",
                    train.getPlatformNumber(), conflict.getTrainNumber(), conflict.getTrainName());
            int alternativePlatform = findAvailablePlatform(newArrival, newDeparture, trainNumber);
            if (alternativePlatform != -1) {
                System.out.printf("Alternative available: Platform %d is free during %s - %s.%n",
                        alternativePlatform, TimeUtil.formatHHMM(newArrival), TimeUtil.formatHHMM(newDeparture));
            }
            return false;
        }

        removeFromArrivalSchedule(train);
        train.setArrivalTime(newArrival);
        train.setDepartureTime(newDeparture);
        train.setStatus(TrainStatus.DELAYED);

        trainSchedule.computeIfAbsent(newArrival, k -> new ArrayList<>()).add(train);
        Collections.sort(trainSchedule.get(newArrival));
        Collections.sort(platformSchedule.get(train.getPlatformNumber()));
        Collections.sort(prioritySchedule.get(train.getPriority().getLevel()));

        System.out.printf("Train %d delayed by %d min(s). Status: DELAYED. New Arrival: %s, Departure: %s.%n",
                trainNumber, delayMinutes, TimeUtil.formatHHMM(newArrival), TimeUtil.formatHHMM(newDeparture));
        return true;
    }

    /**
     * Cancels a train and frees its scheduled platform slot.
     */
    public synchronized boolean cancelTrain(int trainNumber) {
        Train train = trainRegistry.get(trainNumber);
        if (train == null) {
            System.out.printf("Train %d not found.%n", trainNumber);
            return false;
        }

        if (train.getStatus() == TrainStatus.CANCELLED) {
            System.out.printf("Train %d is already cancelled.%n", trainNumber);
            return false;
        }

        train.setStatus(TrainStatus.CANCELLED);
        removeFromArrivalSchedule(train);
        ArrayList<Train> platList = platformSchedule.get(train.getPlatformNumber());
        if (platList != null) {
            platList.remove(train);
        }
        ArrayList<Train> prioList = prioritySchedule.get(train.getPriority().getLevel());
        if (prioList != null) {
            prioList.remove(train);
        }

        System.out.printf("Train %d (%s) has been cancelled. Platform %d is now free.%n",
                trainNumber, train.getTrainName(), train.getPlatformNumber());
        return true;
    }

    /**
     * Displays platform utilization counts and highlights the busiest platform.
     */
    public void displayPlatformUtilization() {
        System.out.println("\n--- Platform Utilization Summary ---");
        Map<Integer, Integer> counts = getPlatformTrainCounts();
        int maxTrains = -1;
        int maxPlatform = -1;

        for (Map.Entry<Integer, Integer> entry : counts.entrySet()) {
            int p = entry.getKey();
            int count = entry.getValue();
            System.out.printf("Platform %d: %d train(s) assigned%n", p, count);
            if (count > maxTrains) {
                maxTrains = count;
                maxPlatform = p;
            }
        }

        if (maxTrains > 0) {
            System.out.printf("Most Utilized Platform: Platform %d (%d trains)%n", maxPlatform, maxTrains);
        } else {
            System.out.println("No scheduled trains currently assigned.");
        }
    }

    /**
     * Returns trains ordered by priority (High -> Medium -> Normal), and chronologically within each level.
     */
    public List<Train> getPrioritySchedule() {
        List<Train> result = new ArrayList<>();
        for (Map.Entry<Integer, ArrayList<Train>> entry : prioritySchedule.entrySet()) {
            ArrayList<Train> list = new ArrayList<>(entry.getValue());
            Collections.sort(list);
            result.addAll(list);
        }
        return Collections.unmodifiableList(result);
    }

    public void printPrioritySchedule() {
        List<Train> list = getPrioritySchedule();
        if (list.isEmpty()) {
            System.out.println("No trains scheduled.");
            return;
        }
        printTable(list, "TRAINS BY PRIORITY (HIGH -> MEDIUM -> NORMAL)");
    }

    /**
     * Automatically assigns an available platform if the preferred platform is occupied.
     */
    public synchronized boolean autoAllocatePlatform(Train train) {
        Train conflict = findConflictingTrain(train.getPlatformNumber(), train.getArrivalTime(),
                train.getDepartureTime(), -1);
        if (conflict == null) {
            return registerTrain(train);
        }

        System.out.printf("Preferred Platform %d is occupied by Train %d. Finding an alternative...%n",
                train.getPlatformNumber(), conflict.getTrainNumber());

        int availablePlatform = findAvailablePlatform(train.getArrivalTime(), train.getDepartureTime(), -1);
        if (availablePlatform != -1) {
            train.setPlatformNumber(availablePlatform);
            System.out.printf("Assigned Platform %d for Train %d (%s).%n",
                    availablePlatform, train.getTrainNumber(), train.getTrainName());
            return registerTrain(train);
        } else {
            System.out.printf("Could not allocate: All platforms are busy during %s - %s.%n",
                    TimeUtil.formatHHMM(train.getArrivalTime()), TimeUtil.formatHHMM(train.getDepartureTime()));
            return false;
        }
    }

    /**
     * Detects overlapping scheduled time intervals across the station.
     */
    public List<String> detectOverlappingTrains() {
        List<String> overlaps = new ArrayList<>();
        List<Train> allTrains = new ArrayList<>(trainRegistry.values());
        for (int i = 0; i < allTrains.size(); i++) {
            Train t1 = allTrains.get(i);
            if (t1.getStatus() == TrainStatus.CANCELLED) continue;
            for (int j = i + 1; j < allTrains.size(); j++) {
                Train t2 = allTrains.get(j);
                if (t2.getStatus() == TrainStatus.CANCELLED) continue;

                if (TimeUtil.doIntervalsOverlap(t1.getArrivalTime(), t1.getDepartureTime(),
                        t2.getArrivalTime(), t2.getDepartureTime())) {
                    String desc = String.format("Train %d (%s, %s-%s, Plat %d) overlaps with Train %d (%s, %s-%s, Plat %d)%s",
                            t1.getTrainNumber(), t1.getTrainName(), TimeUtil.formatHHMM(t1.getArrivalTime()), TimeUtil.formatHHMM(t1.getDepartureTime()), t1.getPlatformNumber(),
                            t2.getTrainNumber(), t2.getTrainName(), TimeUtil.formatHHMM(t2.getArrivalTime()), TimeUtil.formatHHMM(t2.getDepartureTime()), t2.getPlatformNumber(),
                            (t1.getPlatformNumber() == t2.getPlatformNumber() ? " [SAME PLATFORM CONFLICT]" : " [Different Platforms]"));
                    overlaps.add(desc);
                }
            }
        }
        return overlaps;
    }

    /**
     * Identifies the 60-minute window having the highest number of train arrivals.
     */
    public void analyzePeakHour() {
        List<Train> activeTrains = new ArrayList<>();
        for (Train t : trainRegistry.values()) {
            if (t.getStatus() != TrainStatus.CANCELLED) {
                activeTrains.add(t);
            }
        }

        if (activeTrains.isEmpty()) {
            System.out.println("No active train schedules to analyze.");
            return;
        }

        Collections.sort(activeTrains);

        int maxCount = 0;
        int peakStartTime = -1;
        int peakEndTime = -1;
        List<Train> peakTrains = new ArrayList<>();

        for (Train t : activeTrains) {
            int windowStartMin = TimeUtil.toMinutes(t.getArrivalTime());
            int windowEndMin = windowStartMin + 60;
            List<Train> currentWindowTrains = new ArrayList<>();

            for (Train candidate : activeTrains) {
                int arrMin = TimeUtil.toMinutes(candidate.getArrivalTime());
                if (arrMin >= windowStartMin && arrMin < windowEndMin) {
                    currentWindowTrains.add(candidate);
                }
            }

            if (currentWindowTrains.size() > maxCount) {
                maxCount = currentWindowTrains.size();
                peakStartTime = t.getArrivalTime();
                peakEndTime = TimeUtil.fromMinutes(windowEndMin);
                peakTrains = currentWindowTrains;
            }
        }

        System.out.println("\n--- Peak Hour Analysis ---");
        System.out.printf("Peak Window: %s to %s%n", TimeUtil.formatHHMM(peakStartTime), TimeUtil.formatHHMM(peakEndTime));
        System.out.printf("Arrivals in Window: %d train(s)%n", maxCount);
        for (Train pt : peakTrains) {
            System.out.printf("  - %d %s at %s (Platform %d)%n",
                    pt.getTrainNumber(), pt.getTrainName(), TimeUtil.formatHHMM(pt.getArrivalTime()), pt.getPlatformNumber());
        }
    }

    /**
     * Finds which platform is currently free or will become available earliest after reference time.
     */
    public void findNextAvailablePlatform(int currentTime) {
        if (!TimeUtil.isValidHHMM(currentTime)) {
            throw new IllegalArgumentException("Invalid reference time: " + currentTime);
        }

        int targetMin = TimeUtil.toMinutes(currentTime);
        int earliestFreePlatform = -1;
        int earliestFreeMin = Integer.MAX_VALUE;

        for (int p = 1; p <= totalPlatforms; p++) {
            List<Train> list = platformSchedule.get(p);
            int platformFreeAt = targetMin;

            if (list != null) {
                for (Train t : list) {
                    if (t.getStatus() == TrainStatus.CANCELLED) continue;
                    int arrMin = TimeUtil.toMinutes(t.getArrivalTime());
                    int depMin = TimeUtil.toMinutes(t.getDepartureTime());

                    if (arrMin <= targetMin && depMin > targetMin) {
                        platformFreeAt = Math.max(platformFreeAt, depMin);
                    }
                }
            }

            if (platformFreeAt <= targetMin) {
                System.out.printf("Platform %d is currently available at %s.%n", p, TimeUtil.formatHHMM(currentTime));
                return;
            } else if (platformFreeAt < earliestFreeMin) {
                earliestFreeMin = platformFreeAt;
                earliestFreePlatform = p;
            }
        }

        if (earliestFreePlatform != -1) {
            System.out.printf("Platform %d will become available next at %s.%n",
                    earliestFreePlatform, TimeUtil.formatHHMM(TimeUtil.fromMinutes(earliestFreeMin)));
        } else {
            System.out.println("All platforms are currently available.");
        }
    }

    /**
     * Displays summary statistics for the station schedule.
     */
    public void displayStatistics() {
        int total = trainRegistry.size();
        int scheduled = 0;
        int delayed = 0;
        int cancelled = 0;
        int departed = 0;
        int totalDwellMinutes = 0;

        for (Train t : trainRegistry.values()) {
            switch (t.getStatus()) {
                case SCHEDULED -> scheduled++;
                case DELAYED -> delayed++;
                case CANCELLED -> cancelled++;
                case DEPARTED -> departed++;
            }
            if (t.getStatus() != TrainStatus.CANCELLED) {
                totalDwellMinutes += t.getDwellTimeMinutes();
            }
        }

        int activeCount = scheduled + delayed + departed;
        double avgDwell = activeCount > 0 ? (double) totalDwellMinutes / activeCount : 0.0;

        System.out.println("\n--- Station Schedule Statistics ---");
        System.out.printf("Total Registered Trains: %d%n", total);
        System.out.printf("  Scheduled: %d%n", scheduled);
        System.out.printf("  Delayed:   %d%n", delayed);
        System.out.printf("  Cancelled: %d%n", cancelled);
        System.out.printf("  Departed:  %d%n", departed);
        System.out.printf("Average Station Dwell Time: %.1f minutes%n", avgDwell);
    }

    /**
     * Loads the default sample trains into the schedule.
     */
    public void loadSampleData() {
        registerTrain(new Train(12001, "Shatabdi Express", 800, 815, 1, Priority.HIGH));
        registerTrain(new Train(12401, "Rajdhani Express", 830, 845, 2, Priority.HIGH));
        registerTrain(new Train(12625, "Kerala Express", 900, 915, 1, Priority.MEDIUM));
        registerTrain(new Train(12801, "Purushottam Express", 930, 945, 3, Priority.NORMAL));
        registerTrain(new Train(12002, "Jan Shatabdi", 1000, 1015, 2, Priority.MEDIUM));
        registerTrain(new Train(12301, "Howrah Express", 1030, 1045, 1, Priority.NORMAL));
    }

    public Train getTrain(int trainNumber) {
        return trainRegistry.get(trainNumber);
    }

    public TreeMap<Integer, Train> getTrainRegistry() {
        return trainRegistry;
    }

    public TreeMap<Integer, ArrayList<Train>> getTrainSchedule() {
        return trainSchedule;
    }

    public TreeMap<Integer, ArrayList<Train>> getPlatformSchedule() {
        return platformSchedule;
    }

    public TreeMap<Integer, ArrayList<Train>> getPriorityScheduleMap() {
        return prioritySchedule;
    }

    private void insertIntoCollections(Train train) {
        trainRegistry.put(train.getTrainNumber(), train);

        trainSchedule.computeIfAbsent(train.getArrivalTime(), k -> new ArrayList<>()).add(train);
        Collections.sort(trainSchedule.get(train.getArrivalTime()));

        platformSchedule.computeIfAbsent(train.getPlatformNumber(), k -> new ArrayList<>()).add(train);
        Collections.sort(platformSchedule.get(train.getPlatformNumber()));

        prioritySchedule.computeIfAbsent(train.getPriority().getLevel(), k -> new ArrayList<>()).add(train);
        Collections.sort(prioritySchedule.get(train.getPriority().getLevel()));
    }

    private void removeFromArrivalSchedule(Train train) {
        ArrayList<Train> list = trainSchedule.get(train.getArrivalTime());
        if (list != null) {
            list.remove(train);
            if (list.isEmpty()) {
                trainSchedule.remove(train.getArrivalTime());
            }
        }
    }

    private Train findConflictingTrain(int platform, int arrival, int departure, int excludeTrainNumber) {
        ArrayList<Train> list = platformSchedule.get(platform);
        if (list == null) return null;

        for (Train t : list) {
            if (t.getTrainNumber() == excludeTrainNumber) continue;
            if (t.getStatus() == TrainStatus.CANCELLED || t.getStatus() == TrainStatus.DEPARTED) continue;

            if (TimeUtil.doIntervalsOverlap(arrival, departure, t.getArrivalTime(), t.getDepartureTime())) {
                return t;
            }
        }
        return null;
    }

    private int findAvailablePlatform(int arrival, int departure, int excludeTrainNumber) {
        for (int p = 1; p <= totalPlatforms; p++) {
            if (findConflictingTrain(p, arrival, departure, excludeTrainNumber) == null) {
                return p;
            }
        }
        return -1;
    }

    public static void printTable(List<Train> trains, String title) {
        System.out.println("\n" + title);
        System.out.printf("| %-8s | %-20s | %-7s | %-9s | %-8s | %-8s | %-10s |%n",
                "Train No", "Train Name", "Arrival", "Departure", "Platform", "Priority", "Status");
        for (Train t : trains) {
            System.out.println(t.toTableRow());
        }
    }
}
