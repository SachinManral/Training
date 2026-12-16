package Payment;

public class Main {
    public static void main(String[] args) {

        Wallet w = new Wallet();
        w.pay(2000);
        w.refund(500);
        w.auth();
        w.policy();

        Payment p = new Wallet();
        p.pay(1000);
        p.refund(200);
        p.policy();

        System.out.println(Payment.valid(500));

        // Runtime polymorphism
        Payment[] arr = {
            new Wallet(),
            new CorpWallet()
        };

        arr[0].pay(10000);
        arr[1].pay(60000);
    }
}
