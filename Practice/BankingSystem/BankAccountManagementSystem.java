package BankingSystem;

import java.util.Scanner;

public class BankAccountManagementSystem {

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        try {
            BankAccount account = createAccount(scanner);
            if (account == null) {
                return;
            }

            runMenu(scanner, account);
        } finally {
            // Cleanup runs when control leaves the protected structure.
            scanner.close();
        }
    }

    private static BankAccount createAccount(Scanner scanner) {
        System.out.print("Enter account number: ");
        String accountNumber = scanner.nextLine().trim();

        System.out.print("Enter account holder name: ");
        String accountHolderName = scanner.nextLine().trim();

        double initialBalance = readInitialBalance(scanner);

        try {
            return new BankAccount(
                    accountNumber,
                    accountHolderName,
                    initialBalance);
        } catch (IllegalArgumentException e) {
            System.out.println("Account creation failed: " + e.getMessage());
            return null;
        }
    }

    private static void runMenu(Scanner scanner, BankAccount account) {
        boolean running = true;

        while (running) {
            displayMenu();
            System.out.print("Enter your choice: ");

            try {
                int choice = Integer.parseInt(scanner.nextLine().trim());

                switch (choice) {
                    case 1 -> {
                        double amount = readNumericAmount(
                                scanner, "Enter deposit amount: ");
                        account.deposit(amount);
                        System.out.println("Deposit successful.");
                    }
                    case 2 -> {
                        double amount = readNumericAmount(
                                scanner, "Enter withdrawal amount: ");
                        account.withdraw(amount);
                        System.out.println("Withdrawal successful.");
                    }
                    case 3 -> account.displayDetails();
                    case 4 -> {
                        running = false;
                        System.out.println("Exiting system.");
                    }
                    default -> System.out.println(
                            "Invalid choice! Please select 1 to 4.");
                }
            } catch (NumberFormatException e) {
                // NumberFormatException is a subclass of IllegalArgumentException.
                System.out.println("Invalid menu input! Enter a number from 1 to 4.");
            } catch (InsufficientBalanceException e) {
                System.out.println(e.getMessage());
            } catch (IllegalArgumentException e) {
                System.out.println("Invalid amount: " + e.getMessage());
            }
        }
    }

    private static double readNumericAmount(Scanner scanner, String prompt) {
        while (true) {
            System.out.print(prompt);

            try {
                return Double.parseDouble(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Invalid input! Please enter a numeric amount.");
            }
        }
    }

    private static double readInitialBalance(Scanner scanner) {
        while (true) {
            double amount = readNumericAmount(
                    scanner, "Enter initial balance: ");

            if (Double.isFinite(amount) && amount >= 0) {
                return amount;
            }

            System.out.println("Initial balance must be a finite, non-negative number.");
        }
    }

    private static void displayMenu() {
        System.out.println("\n=>BANK ACCOUNT MENU");
        System.out.println("1. Deposit Money");
        System.out.println("2. Withdraw Money");
        System.out.println("3. Display Account Details");
        System.out.println("4. Exit");
    }
}