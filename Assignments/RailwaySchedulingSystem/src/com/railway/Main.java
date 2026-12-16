package com.railway;

import com.railway.model.Priority;
import com.railway.model.Train;
import com.railway.model.TrainStatus;
import com.railway.service.RailwayStationManager;
import com.railway.util.TimeUtil;

import java.util.List;
import java.util.Map;
import java.util.Scanner;

public class Main {

    private static final int DEFAULT_PLATFORMS = 3;

    public static void main(String[] args) {
        RailwayStationManager manager = new RailwayStationManager(DEFAULT_PLATFORMS);
        Scanner scanner = new Scanner(System.in);

        System.out.println("Railway Station Scheduling System");
        System.out.println("Loading station with " + DEFAULT_PLATFORMS + " platforms and sample trains...");
        manager.loadSampleData();
        System.out.println("Ready.");

        boolean running = true;
        while (running) {
            printMenu();
            System.out.print("Enter choice (0-16): ");
            String input = scanner.nextLine().trim();

            if (input.isEmpty()) {
                continue;
            }

            try {
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1 -> handleRegisterTrain(manager, scanner);
                    case 2 -> manager.printCompleteSchedule();
                    case 3 -> handleNextArrivingTrain(manager, scanner);
                    case 4 -> handleTrainsInInterval(manager, scanner);
                    case 5 -> handlePlatformManagement(manager, scanner);
                    case 6 -> handleRescheduleTrain(manager, scanner);
                    case 7 -> handleTrainDelay(manager, scanner);
                    case 8 -> handleCancelTrain(manager, scanner);
                    case 9 -> manager.displayPlatformUtilization();
                    case 10 -> manager.printPrioritySchedule();
                    case 11 -> handleAutoAllocatePlatform(manager, scanner);
                    case 12 -> handleOverlapDetection(manager);
                    case 13 -> manager.analyzePeakHour();
                    case 14 -> handleNextAvailablePlatform(manager, scanner);
                    case 15 -> manager.displayStatistics();
                    case 16 -> {
                        System.out.println("\nResetting sample trains...");
                        manager = new RailwayStationManager(DEFAULT_PLATFORMS);
                        manager.loadSampleData();
                        System.out.println("Done.");
                    }
                    case 0 -> {
                        System.out.println("Exiting system.");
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
        System.out.println("1. Register New Train");
        System.out.println("2. View Complete Schedule");
        System.out.println("3. Find Next Arriving Train");
        System.out.println("4. Find Trains in Time Interval");
        System.out.println("5. Platform Management");
        System.out.println("6. Reschedule Train");
        System.out.println("7. Update Train Delay");
        System.out.println("8. Cancel Train");
        System.out.println("9. Platform Utilization");
        System.out.println("10. View Trains by Priority");
        System.out.println("11. Auto-Allocate Platform on Conflict");
        System.out.println("12. Check Overlapping Schedules");
        System.out.println("13. Peak Hour Analysis");
        System.out.println("14. Next Available Platform");
        System.out.println("15. Station Statistics");
        System.out.println("16. Reload Sample Data");
        System.out.println("0. Exit");
    }

    private static void handleRegisterTrain(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nRegister New Train:");
        try {
            System.out.print("Enter Train Number (e.g. 12951): ");
            int trainNumber = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Train Name (e.g. Mumbai Rajdhani): ");
            String trainName = scanner.nextLine().trim();

            System.out.print("Enter Arrival Time (HHMM, e.g. 1100): ");
            int arrival = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Departure Time (HHMM, e.g. 1115): ");
            int departure = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Platform (1 to " + manager.getTotalPlatforms() + "): ");
            int platform = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Priority (1 = High, 2 = Medium, 3 = Normal): ");
            int priorityCode = Integer.parseInt(scanner.nextLine().trim());
            Priority priority = Priority.fromLevel(priorityCode);

            Train train = new Train(trainNumber, trainName, arrival, departure, platform, priority, TrainStatus.SCHEDULED);
            manager.registerTrain(train);
        } catch (NumberFormatException e) {
            System.out.println("Expected numeric input.");
        } catch (IllegalArgumentException e) {
            System.out.println("Validation Error: " + e.getMessage());
        }
    }

    private static void handleNextArrivingTrain(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nFind Next Arriving Train:");
        try {
            System.out.print("Enter Current Time: ");
            int currentTime = Integer.parseInt(scanner.nextLine().trim());

            Train nextTrain = manager.findNextArrivingTrain(currentTime);
            if (nextTrain != null) {
                System.out.println("\nNext Arriving Train:");
                System.out.println("Train Number: " + nextTrain.getTrainNumber());
                System.out.println("Train Name: " + nextTrain.getTrainName());
                System.out.println("Arrival Time: " + TimeUtil.formatHHMM(nextTrain.getArrivalTime()));
                System.out.println("Departure Time: " + TimeUtil.formatHHMM(nextTrain.getDepartureTime()));
                System.out.println("Platform: " + nextTrain.getPlatformNumber());
            } else {
                System.out.println("No trains scheduled after " + TimeUtil.formatHHMM(currentTime) + ".");
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleTrainsInInterval(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nTrains in Time Interval:");
        try {
            System.out.print("Enter Start Time (HHMM): ");
            int start = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter End Time (HHMM): ");
            int end = Integer.parseInt(scanner.nextLine().trim());

            List<Train> list = manager.findTrainsInInterval(start, end);
            if (list.isEmpty()) {
                System.out.printf("No trains found arriving between %s and %s.%n",
                        TimeUtil.formatHHMM(start), TimeUtil.formatHHMM(end));
            } else {
                RailwayStationManager.printTable(list,
                        String.format("Trains Arriving Between %s and %s", TimeUtil.formatHHMM(start), TimeUtil.formatHHMM(end)));
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handlePlatformManagement(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nPlatform Management:");
        System.out.println("a. View trains on a platform");
        System.out.println("b. Find next train arriving at a platform");
        System.out.println("c. View train counts for each platform");
        System.out.print("Select (a/b/c): ");
        String sub = scanner.nextLine().trim().toLowerCase();

        switch (sub) {
            case "a" -> {
                System.out.print("Enter Platform (1 to " + manager.getTotalPlatforms() + "): ");
                try {
                    int p = Integer.parseInt(scanner.nextLine().trim());
                    List<Train> list = manager.getTrainsOnPlatform(p);
                    if (list.isEmpty()) {
                        System.out.printf("No trains scheduled on Platform %d.%n", p);
                    } else {
                        RailwayStationManager.printTable(list, "Trains on Platform " + p);
                    }
                } catch (Exception e) {
                    System.out.println("Error: " + e.getMessage());
                }
            }
            case "b" -> {
                System.out.print("Enter Platform Number: ");
                try {
                    int p = Integer.parseInt(scanner.nextLine().trim());
                    System.out.print("Enter Current Time (HHMM): ");
                    int curTime = Integer.parseInt(scanner.nextLine().trim());

                    Train next = manager.findNextTrainOnPlatform(p, curTime);
                    if (next != null) {
                        System.out.println("\nNext train arriving at Platform " + p + ":");
                        System.out.println(next);
                    } else {
                        System.out.printf("No upcoming trains on Platform %d after %s.%n", p, TimeUtil.formatHHMM(curTime));
                    }
                } catch (Exception e) {
                    System.out.println("Error: " + e.getMessage());
                }
            }
            case "c" -> {
                Map<Integer, Integer> counts = manager.getPlatformTrainCounts();
                System.out.println("\nPlatform Counts:");
                counts.forEach((platform, count) ->
                        System.out.printf("Platform %d: %d train(s)%n", platform, count));
            }
            default -> System.out.println("Invalid selection.");
        }
    }

    private static void handleRescheduleTrain(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nReschedule Train:");
        try {
            System.out.print("Enter Train Number: ");
            int trainNum = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter New Arrival Time (HHMM): ");
            int newArr = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter New Departure Time (HHMM): ");
            int newDep = Integer.parseInt(scanner.nextLine().trim());

            manager.rescheduleTrain(trainNum, newArr, newDep);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleTrainDelay(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nUpdate Train Delay:");
        try {
            System.out.print("Enter Train Number: ");
            int trainNum = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Delay in Minutes: ");
            int delayMins = Integer.parseInt(scanner.nextLine().trim());

            manager.handleTrainDelay(trainNum, delayMins);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleCancelTrain(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nCancel Train:");
        try {
            System.out.print("Enter Train Number: ");
            int trainNum = Integer.parseInt(scanner.nextLine().trim());

            manager.cancelTrain(trainNum);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleAutoAllocatePlatform(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nAuto-Allocate Platform on Conflict:");
        try {
            System.out.print("Enter Train Number: ");
            int trainNum = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Train Name: ");
            String name = scanner.nextLine().trim();

            System.out.print("Enter Arrival Time (HHMM): ");
            int arr = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Departure Time (HHMM): ");
            int dep = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Preferred Platform: ");
            int preferredPlat = Integer.parseInt(scanner.nextLine().trim());

            System.out.print("Enter Priority (1 = High, 2 = Medium, 3 = Normal): ");
            Priority p = Priority.fromLevel(Integer.parseInt(scanner.nextLine().trim()));

            Train train = new Train(trainNum, name, arr, dep, preferredPlat, p);
            manager.autoAllocatePlatform(train);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void handleOverlapDetection(RailwayStationManager manager) {
        System.out.println("\nOverlapping Train Schedules:");
        List<String> overlaps = manager.detectOverlappingTrains();
        if (overlaps.isEmpty()) {
            System.out.println("No overlapping train schedules found.");
        } else {
            System.out.printf("Detected %d overlapping interval(s):%n", overlaps.size());
            for (String o : overlaps) {
                System.out.println(" - " + o);
            }
        }
    }

    private static void handleNextAvailablePlatform(RailwayStationManager manager, Scanner scanner) {
        System.out.println("\nFind Next Available Platform:");
        try {
            System.out.print("Enter Time (HHMM): ");
            int time = Integer.parseInt(scanner.nextLine().trim());
            manager.findNextAvailablePlatform(time);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
