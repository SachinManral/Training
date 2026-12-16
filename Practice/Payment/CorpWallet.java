package Payment;

public class CorpWallet extends Wallet {

    @Override
    public void pay(double amt) {
        if (amt > 50000)
            System.out.println("Limit exceeded");
        else
            super.pay(amt);
    }
}

