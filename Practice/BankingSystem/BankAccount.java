package BankingSystem;

public class BankAccount {

    private final String accountNumber;
    private final String accountHolderName;
    private double balance;

    public BankAccount(
            String accountNumber,
            String accountHolderName,
            double initialBalance) {

        if (accountNumber == null || accountNumber.isBlank()) {
            throw new IllegalArgumentException("Account number cannot be empty.");
        }

        if (accountHolderName == null || accountHolderName.isBlank()) {
            throw new IllegalArgumentException("Account holder name cannot be empty.");
        }

        if (!Double.isFinite(initialBalance) || initialBalance < 0) {
            throw new IllegalArgumentException("Initial balance must be a finite, non-negative number.");
        }

        this.accountNumber = accountNumber;
        this.accountHolderName = accountHolderName;
        this.balance = initialBalance;
    }

    /** Deposits a positive, finite amount into the account. */
    public void deposit(double amount) {
        validateAmount(amount);

        double updatedBalance = balance + amount;
        if (!Double.isFinite(updatedBalance)) {
            throw new IllegalArgumentException("Deposit would make the balance too large.");
        }

        // Change the balance only after all validation succeeds.
        balance = updatedBalance;
    }

    /**
     * Withdraws a positive, finite amount if sufficient funds are available.
     *
     * @throws InsufficientBalanceException if amount exceeds the balance
     */
    public void withdraw(double amount)
            throws InsufficientBalanceException {

        validateAmount(amount);

        if (amount > balance) {
            throw new InsufficientBalanceException("Insufficient balance.");
        }

        // Change the balance only after all validation succeeds.
        balance -= amount;
    }

    private void validateAmount(double amount) {
        if (!Double.isFinite(amount) || amount <= 0) {
            throw new IllegalArgumentException("Amount must be a finite number greater than zero.");
        }
    }

    public void displayDetails() {
        System.out.println("\n=>ACCOUNT DETAILS");
        System.out.println("Account Number: " + accountNumber);
        System.out.println("Account Holder: " + accountHolderName);
        System.out.printf("Current Balance: %.2f%n", balance);
    }

    public double getBalance() {
        return balance;
    }
}
