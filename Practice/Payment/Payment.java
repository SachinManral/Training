package Payment;

public interface Payment {
    void pay(double amt);
    void refund(double amt);

    default void policy() {
        System.out.println("Payment policy");
        System.out.println(category());
    }

    static boolean valid(double amt) {
        return amt > 0;
    }

    private String category() {
        return "Digital Payment";
    }
}
