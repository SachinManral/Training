import java.util.ArrayList;
import java.util.function.Function;
import java.util.function.Predicate;

public class StudentResultSystem {

    // Predicate to check if a student's average is 60 or above
    static Predicate<Student> isPassed = student -> student.getAverage() >= 60;

    // Function to assign a grade based on the student's average marks
    static Function<Student, String> assignGrade = student -> {
        double avg = student.getAverage();
        if (avg >= 80) {
            return "A";
        } else if (avg >= 70) {
            return "B";
        } else if (avg >= 60) {
            return "C";
        } else {
            return "Fail";
        }
    };

    // Helper method used with a method reference to print each student's result
    public static void displayResult(Student student) {
        String status = isPassed.test(student) ? "Pass" : "Fail";
        String grade = assignGrade.apply(student);

        System.out.printf("Roll No: %d | Name: %-15s | Average: %5.2f | Status: %-4s | Grade: %s%n",
                student.getRollNo(), student.getName(), student.getAverage(), status, grade);
    }

    public static void main(String[] args) {
        // Store students in an ArrayList
        ArrayList<Student> students = new ArrayList<>();
        students.add(new Student(1, "Rahul Kumar", 85, 90, 88));
        students.add(new Student(2, "Sneha Gupta", 72, 75, 78));
        students.add(new Student(3, "Aman Verma", 60, 64, 62));
        students.add(new Student(4, "Pooja Shah", 45, 52, 50));
        students.add(new Student(5, "Kiran Rao", 80, 82, 79));
        students.add(new Student(6, "Neha Joshi", 58, 55, 61));

        // Display all student results using a method reference
        System.out.println("All Student Results:");
        students.forEach(StudentResultSystem::displayResult);

        // Collect passing students using the Predicate
        ArrayList<Student> passedStudents = new ArrayList<>();
        for (Student student : students) {
            if (isPassed.test(student)) {
                passedStudents.add(student);
            }
        }

        // Display passing students using System.out::println method reference
        System.out.println("\nStudents Scoring 60 or Above (Passed):");
        passedStudents.forEach(System.out::println);
    }
}
