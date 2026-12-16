package Interface;

public class Manager {
    public static void main(String[] args) {
        Vehicle car = new Car();
        Vehicle truck = new Truck();

        System.out.println("Car has " + car.noofWheels() + " wheels.");
        System.out.println("Truck has " + truck.noofWheels() + " wheels.");
    }
}