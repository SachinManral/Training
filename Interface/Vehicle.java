package Interface;

public interface Vehicle {
    default int noofWheels() {
        return 0;
    }
}
