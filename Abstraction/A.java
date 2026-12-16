abstract class A {
    abstract void eat();

    void walk() {
        System.out.println("Walking...");
    }
}

interface B {
    void run();
}

class C extends A implements B {
    void eat() {
        System.out.println("Eating...");
    }

    public void run() {
        System.out.println("Running...");
    }
}

class Main {
    public static void main(String[] args) {
        A objA = new C();
        B objB = new C();
        C objC = new C();

        objA.eat();
        objA.walk();
        //obj.run(); //compile-time error because the reference type A does not have the run() method.

        //objB.eat(); //compile-time error because the reference type B does not have the eat() method.
        //objB.walk(); //compile-time error because the reference type B does not have the walk() method.
        objB.run();
        
        objC.eat();
        objC.walk();
        objC.run();
    }
}