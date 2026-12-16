public class A {
    public int sum(int a, int b){
        System.out.println("This is class A");
        return a + b;
    }
    public int sum(int a, float b){
        System.out.println("This is class A");
        return 0;
    }
    public int sum(int a, int b, int c){
        System.out.println("This is class A");
        return a + b + c;
    }
}