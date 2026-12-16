// Abstract class can't be used to create objects (to access it, it must be inherited from another class).
// An abstract class can have abstract and non-abstract methods (methods with body).
// Abstract method can only be used in an abstract class, and it does not have a body. The body is provided by the subclass (inherited from).

abstract class Animal {
    public abstract void makeSound();
    
    public void eat() {
        System.out.println("The animal eats");
    }
}

class cat extends Animal {
    public void makeSound() {
        System.out.println("Meow");
    }
}

class Dog extends Animal {
    public void makeSound() {
        System.out.println("Woof");
    }
}

class Main {
    public static void main(String[] args) {
        //Animal a1 = new Animal();    // Can't be instatiated because Animal is abstract

        Animal myCat = new cat();
        myCat.makeSound(); // Output: Meow
        myCat.eat();       // Output: The animal eats

        Animal myDog = new Dog();
        myDog.makeSound(); // Output: Woof
        myDog.eat();       // Output: The animal eats
    }
}