# Unique Visitor Tracking System

A clean Java application that records and tracks unique website visitors while preserving their initial visit order using the `LinkedHashSet` implementation from the Java Collection Framework.

---

## Project Structure

```
Assignments/
└── VisitorTrackingSystem/
    ├── bin/                               # Compiled bytecode (.class files)
    ├── src/
    │   └── com/
    │       └── visitor/
    │           ├── service/
    │           │   └── VisitorTracker.java # Core service encapsulating LinkedHashSet
    │           ├── Main.java              # Interactive console application
    │           └── VisitorTrackerTest.java # Automated verification suite
    └── README.md                          # Documentation and instructions
```

---

## Why LinkedHashSet?

Java's `LinkedHashSet` combines a hash table with a doubly-linked list:
- **Uniqueness**: Guarantees that each visitor ID is recorded only once (subsequent visits are ignored).
- **Insertion Order**: Iteration order reflects the exact sequence in which visitors first arrived at the website.
- **Constant-Time Performance**: Offers $O(1)$ expected time complexity for `add()`, `contains()`, and `remove()`.

---

## LinkedHashSet Methods Explored

| Method | Purpose in Application |
|---|---|
| `add(visitorId)` | Records a visitor; stores newly arriving IDs while ignoring duplicates |
| `contains(visitorId)` | Checks in $O(1)$ time if a visitor has previously visited |
| `remove(visitorId)` | Removes a visitor from the active record set |
| `size()` | Returns the count of unique visitors |
| `isEmpty()` | Verifies whether any visitor records exist |
| `clear()` | Flushes all visitor records from the collection |

---

## Re-insertion Behavior

**Question**: What happens if Visitor ID `105` is removed and then inserted again?

**Observation**:
When Visitor `105` is removed, its entry in the underlying doubly-linked list is removed. When it is inserted again later, `LinkedHashSet` treats it as a brand-new insertion, placing it at the **tail** (end) of the collection rather than restoring its previous position.

---

## How to Compile and Run

### Option 1: From the Project Directory
```powershell
cd "Assignments\VisitorTrackingSystem"

# Compile:
javac -d "bin" (Get-ChildItem -Path "src" -Recurse -Filter "*.java").FullName

# Run Interactive CLI:
java -cp "bin" com.visitor.Main

# Run Automated Test Suite:
java -cp "bin" com.visitor.VisitorTrackerTest
```

### Option 2: From the Workspace Root
```powershell
# Compile:
javac -d "Assignments\VisitorTrackingSystem\bin" (Get-ChildItem -Path "Assignments\VisitorTrackingSystem\src" -Recurse -Filter "*.java").FullName

# Run Interactive CLI:
java -cp "Assignments\VisitorTrackingSystem\bin" com.visitor.Main

# Run Automated Test Suite:
java -cp "Assignments\VisitorTrackingSystem\bin" com.visitor.VisitorTrackerTest
```

---

## Sample Execution Output

```
Sample Input:
101 105 102 101 108 105 110

1. All Unique Visitors:
Unique Visitors: 101 105 102 108 110

2. Search Visitor (105):
Visitor has already visited the website.

3. Remove Visitor (102):
Visitor removed successfully.
Updated Visitor List: 101 105 108 110

4. Total Unique Visitors:
Total Unique Visitors: 4
```
