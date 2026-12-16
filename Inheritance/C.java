public class C {
    public static void main(String[] args) {
        A a = new A();
        a.sound();

        B b = new B();
        b.sound();

        A c = new B();
        c.sound();
    }
}
