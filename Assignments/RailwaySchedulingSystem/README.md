# Smart Railway Station Scheduling System

A modular, clean-code Java application designed to manage train arrivals, departures, platform assignments, delays, and priority-based scheduling at a railway station using Java's `TreeMap` collection framework.

---

## Project Structure

```
Assignments/
└── RailwaySchedulingSystem/
    ├── bin/                               # Compiled bytecode (.class files)
    ├── src/
    │   └── com/
    │       └── railway/
    │           ├── model/
    │           │   ├── Priority.java      # Enum: HIGH (1), MEDIUM (2), NORMAL (3)
    │           │   ├── TrainStatus.java   # Enum: SCHEDULED, DELAYED, CANCELLED, DEPARTED
    │           │   └── Train.java         # Train entity with validation & formatting
    │           ├── service/
    │           │   └── RailwayStationManager.java # Core scheduling engine using TreeMaps
    │           ├── util/
    │           │   └── TimeUtil.java      # HHMM validation, conversions, and overlap logic
    │           ├── Main.java              # Interactive Console UI with clean menus
    │           └── RailwaySystemTest.java # Automated verification suite & test cases
    └── README.md                          # Documentation and execution guide
```

---

## TreeMap Architecture

The system utilizes multiple specialized `TreeMap` structures for $O(\log N)$ search, sorted traversal, range queries (`subMap`), and nearest-element lookups (`tailMap`, `higherKey`):

| Map Variable | Type | Purpose | Key Property Leveraged |
|---|---|---|---|
| `trainSchedule` | `TreeMap<Integer, ArrayList<Train>>` | Maintains trains in chronological arrival-time order | Natural ordering of arrival time (HHMM); supports duplicate arrivals on different platforms without data loss |
| `platformSchedule` | `TreeMap<Integer, ArrayList<Train>>` | Groups trains by platform number | Sorted platform keys with per-platform train lists |
| `prioritySchedule` | `TreeMap<Integer, ArrayList<Train>>` | Groups trains by priority (1 = High, 2 = Medium, 3 = Normal) | Priority ordering; preserves chronological order within each priority |
| `trainRegistry` | `TreeMap<Integer, Train>` | Quick lookup of any train by its unique Train Number | Fast $O(\log N)$ train lookup for rescheduling, cancellation, and delays |

---

## Core Features

1. **Register a New Train**:
   - Validates format (HHMM, 0000–2359, minutes < 60) and ensures `arrival < departure`.
   - Prevents duplicate train numbers.
   - Detects and rejects conflicting platform bookings where another active train occupies the platform during that interval.
2. **Display Complete Train Schedule**:
   - Displays all scheduled trains in ascending order of arrival time formatted as an ASCII table.
3. **Find Next Arriving Train**:
   - Uses `trainSchedule.tailMap(currentTime, false)` to find the earliest active train arriving strictly after the given user time (e.g. `0840` -> `12625 Kerala Express` at `0900`).
4. **Find Trains Within Time Interval**:
   - Uses `trainSchedule.subMap(startTime, true, endTime, true)` to return all arrivals in the interval.
5. **Platform Management**:
   - View trains assigned to a specific platform.
   - Find the next arriving train on a specific platform.
   - Display total train counts per platform.
6. **Reschedule Train**:
   - Updates arrival and departure times while validating platform availability (excluding self).
7. **Handle Train Delays**:
   - Adds minutes to arrival and departure, checks for platform collisions, and updates status to `DELAYED`.
8. **Cancel Train**:
   - Removes entry from active schedules, frees up platform availability, and sets status to `CANCELLED`.
9. **Platform Utilization**:
   - Counts active trains per platform and identifies the platform with maximum load.
10. **Priority-Based Train Display**:
    - Groups and displays trains ordered by Priority (1 -> 2 -> 3), sorted chronologically within each priority tier.
11. **Automatic Platform Allocation**:
    - If the preferred platform is occupied, automatically finds and allocates an alternative free platform.
12. **Train Overlapping Detection**:
    - Scans and detects any overlapping train occupancy intervals across the station.
13. **Peak Hour Analysis**:
    - Identifies the 60-minute window with the maximum number of train arrivals.
14. **Next Available Platform**:
    - Given a specific time, determines which platform is currently free or will become free first.
15. **Train Schedule Statistics**:
    - Calculates total, scheduled, delayed, cancelled, departed counts, and station average dwell time.

---

## How to Compile and Run

### Option 1: From the Project Directory
```powershell
cd "Assignments\RailwaySchedulingSystem"

# Compile:
javac -d "bin" (Get-ChildItem -Path "src" -Recurse -Filter "*.java").FullName

# Run Interactive Application:
java -cp "bin" com.railway.Main

# Run Test Suite:
java -cp "bin" com.railway.RailwaySystemTest
```

### Option 2: From Workspace Root
```powershell
# Compile:
javac -d "Assignments\RailwaySchedulingSystem\bin" (Get-ChildItem -Path "Assignments\RailwaySchedulingSystem\src" -Recurse -Filter "*.java").FullName

# Run Interactive Application:
java -cp "Assignments\RailwaySchedulingSystem\bin" com.railway.Main

# Run Test Suite:
java -cp "Assignments\RailwaySchedulingSystem\bin" com.railway.RailwaySystemTest
```

---

## Sample Pre-loaded Dataset

| Train No | Train Name | Arrival | Departure | Platform | Priority | Status |
|:---:|:---|:---:|:---:|:---:|:---:|:---:|
| 12001 | Shatabdi Express | 0800 | 0815 | 1 | High (1) | Scheduled |
| 12401 | Rajdhani Express | 0830 | 0845 | 2 | High (1) | Scheduled |
| 12625 | Kerala Express | 0900 | 0915 | 1 | Medium (2) | Scheduled |
| 12801 | Purushottam Express | 0930 | 0945 | 3 | Normal (3) | Scheduled |
| 12002 | Jan Shatabdi | 1000 | 1015 | 2 | Medium (2) | Scheduled |
| 12301 | Howrah Express | 1030 | 1045 | 1 | Normal (3) | Scheduled |
