public class Student {
    private int rollNo;
    private String name;
    private double subject1Marks;
    private double subject2Marks;
    private double subject3Marks;

    public Student(int rollNo, String name, double subject1Marks, double subject2Marks, double subject3Marks) {
        this.rollNo = rollNo;
        this.name = name;
        this.subject1Marks = subject1Marks;
        this.subject2Marks = subject2Marks;
        this.subject3Marks = subject3Marks;
    }

    public int getRollNo() {
        return rollNo;
    }

    public void setRollNo(int rollNo) {
        this.rollNo = rollNo;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getSubject1Marks() {
        return subject1Marks;
    }

    public void setSubject1Marks(double subject1Marks) {
        this.subject1Marks = subject1Marks;
    }

    public double getSubject2Marks() {
        return subject2Marks;
    }

    public void setSubject2Marks(double subject2Marks) {
        this.subject2Marks = subject2Marks;
    }

    public double getSubject3Marks() {
        return subject3Marks;
    }

    public void setSubject3Marks(double subject3Marks) {
        this.subject3Marks = subject3Marks;
    }

    // Calculate average marks of the three subjects
    public double getAverage() {
        return (subject1Marks + subject2Marks + subject3Marks) / 3.0;
    }

    @Override
    public String toString() {
        return String.format("Roll No: %d | Name: %-15s | Average: %.2f",
                rollNo, name, getAverage());
    }
}
