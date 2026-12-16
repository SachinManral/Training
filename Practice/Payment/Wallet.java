package Payment;

public class Wallet implements Payment, Secure {

    @Override
    public void pay(double amt) {
        if (Payment.valid(amt))
            System.out.println("Paid: " + amt);
        else
            System.out.println("Invalid amount");
    }

    @Override
    public void refund(double amt) {
        if (Payment.valid(amt))
            System.out.println("Refunded: " + amt);
        else
            System.out.println("Invalid amount");
    }

    @Override
    public void auth() {
        System.out.println("Authenticated");
    }

    @Override
    public void policy() {
        Payment.super.policy();
        Secure.super.policy();
    }

    // Not an override; this is a separate static method.
    public static boolean valid(double amt) {
        return Payment.valid(amt);
    }
}
