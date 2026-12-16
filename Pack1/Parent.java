package pack1;

public class Parent {
    protected int num;
    protected String name;

    public Parent() {
        this(100, "Parent Class");
    }

    public Parent(int num, String name) {
        this.num = num;
        this.name = name;
    }

    // public int getNum() {
    //     return num;
    // }
    // public String getName() {
    //     return name;
    // }
}


