package Payment;

public interface Secure {
    void auth();

    default void policy() {
        System.out.println("Security policy");
    }
}
