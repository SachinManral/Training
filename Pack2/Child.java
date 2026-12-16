package pack2;
import pack1.Parent;

public class Child extends Parent {
    public Child() {
        super();
    }

    public static void main(String[] args) {
        Child child = new Child();
        System.out.println(child.num);  
        System.out.println(child.name);
    }
}
