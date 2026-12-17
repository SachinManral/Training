import java.util.ArrayList;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;

public class EmployeeSalaryAnalyzer {

    public static void main(String[] args) {
        // 1. Store at least 10 employees in an ArrayList
        ArrayList<Employee> employees = new ArrayList<>();
        employees.add(new Employee(101, "Aarav Sharma", "Engineering", 75000));
        employees.add(new Employee(102, "Priya Nair", "Marketing", 45000));
        employees.add(new Employee(103, "Rohan Verma", "Engineering", 62000));
        employees.add(new Employee(104, "Sneha Patel", "HR", 48000));
        employees.add(new Employee(105, "Vikram Singh", "Finance", 85000));
        employees.add(new Employee(106, "Ananya Iyer", "Sales", 52000));
        employees.add(new Employee(107, "Karan Mehta", "Support", 38000));
        employees.add(new Employee(108, "Meera Joshi", "Engineering", 90000));
        employees.add(new Employee(109, "Arjun Reddy", "Operations", 49500));
        employees.add(new Employee(110, "Divya Kapoor", "Finance", 58000));

        // 2. Predicate to check if salary is greater than Rs. 50,000
        Predicate<Employee> isEligible = emp -> emp.getSalary() > 50000;

        // 3. Function to calculate a 10% bonus for an employee
        Function<Employee, Double> calculateBonus = emp -> emp.getSalary() * 0.10;

        // 4. Consumer to display employee name, salary, and calculated bonus
        Consumer<Employee> displayBonusDetails = emp -> {
            double bonus = calculateBonus.apply(emp);
            System.out.printf("Name: %-15s | Salary: Rs. %8.2f | Bonus (10%%): Rs. %7.2f%n",
                    emp.getName(), emp.getSalary(), bonus);
        };

        System.out.println("All Employees:");
        // Method reference to print each employee using Employee.toString()
        employees.forEach(System.out::println);

        System.out.println("\nEmployees Eligible for Bonus (Salary > Rs. 50,000):");
        double totalBonusExpenditure = 0.0;

        for (Employee emp : employees) {
            if (isEligible.test(emp)) {
                displayBonusDetails.accept(emp);
                totalBonusExpenditure += calculateBonus.apply(emp);
            }
        }

        // 5. Display total bonus expenditure
        System.out.printf("%nTotal Bonus Expenditure: Rs. %.2f%n", totalBonusExpenditure);
    }
}
