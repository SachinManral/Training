package com.railway.model;

/**
 * Priority levels for trains:
 * 1 = High, 2 = Medium, 3 = Normal
 */
public enum Priority {
    HIGH(1, "High"),
    MEDIUM(2, "Medium"),
    NORMAL(3, "Normal");

    private final int level;
    private final String description;

    Priority(int level, String description) {
        this.level = level;
        this.description = description;
    }

    public int getLevel() {
        return level;
    }

    public String getDescription() {
        return description;
    }

    public static Priority fromLevel(int level) {
        for (Priority p : values()) {
            if (p.level == level) {
                return p;
            }
        }
        throw new IllegalArgumentException("Invalid priority level: " + level + ". Expected 1 (High), 2 (Medium), or 3 (Normal).");
    }

    @Override
    public String toString() {
        return description + " (" + level + ")";
    }
}
