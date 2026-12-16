abstract class Employee {
    int empId;
    String empName;

    Employee(int empId, String empName) {
        this.empId = empId;
        this.empName = empName;
    }

    abstract void calSalary();

    void display() {
        System.out.println("ID: " + empId);
        System.out.println("Name: " + empName);
    }
}

class FullTime extends Employee {
    double baseSalary, bonus;

    FullTime(int id, String name, double baseSalary, double bonus) {
        super(id, name);
        this.baseSalary = baseSalary;
        this.bonus = bonus;
    }

    void calSalary() {
        System.out.println("Monthly Salary: " + (baseSalary + bonus));
    }
}

class PartTime extends Employee {
    int hours;
    double rate;

    PartTime(int id, String name, int hours, double rate) {
        super(id, name);
        this.hours = hours;
        this.rate = rate;
    }

    void calSalary() {
        System.out.println("Monthly Salary: " + (hours * rate));
    }
}

class Main {
    public static void main(String[] args) {
        Employee e1 = new FullTime(101, "Rahul", 30000, 5000);
        Employee e2 = new PartTime(102, "Aman", 80, 200);

        e1.display();
        e1.calSalary();

        System.out.println();

        e2.display();
        e2.calSalary();
    }
}