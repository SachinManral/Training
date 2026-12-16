class Animal {
    void move(){
        System.out.println("The animal moves");
    }

    void eat(){
        System.out.println("The animal eats");
    }
}

class Dog extends Animal {
    void move(){
        System.out.println("The dog runs");
    }

    void eat(){
        System.out.println("The dog eats");
    }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Animal();
        a.move();
        a.eat();

        Dog d = new Dog();
        d.move();
        d.eat();
    }
}