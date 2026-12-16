// Step 5: Final Smart Calculator
// Combines Function Declarations, Function Expressions, var, let, const, and Hoisting.

const calculatorName = "Smart Calculator";
let firstNumber = 20;
let secondNumber = 10;

// Hoisting Demonstration:
// `add` is called BEFORE its Function Declaration appears in the file.
// This works because Function Declarations are fully hoisted into memory.
var additionResult = add(firstNumber, secondNumber);

// Function Expressions using `const`:
// These are NOT callable before these lines because `const` variables
// remain in the Temporal Dead Zone (TDZ) until initialized.
const subtract = function (a, b) {
    return a - b;
};

const multiply = function (a, b) {
    return a * b;
};

const divide = function (a, b) {
    if (b === 0) {
        return "Error: Cannot divide by zero.";
    }
    return a / b;
};

// Calling the Function Expressions only AFTER initialization
const subtractionResult = subtract(firstNumber, secondNumber);
const multiplicationResult = multiply(firstNumber, secondNumber);
const divisionResult = divide(firstNumber, secondNumber);

// Display all results
console.log("Calculator: " + calculatorName);
console.log("First Number: " + firstNumber);
console.log("Second Number: " + secondNumber);
console.log("Addition: " + additionResult);
console.log("Subtraction: " + subtractionResult);
console.log("Multiplication: " + multiplicationResult);
console.log("Division: " + divisionResult);

// Test division by zero
let zeroDivisor = 0;
console.log("\nTesting Division by Zero:");
console.log("Division (20 / 0): " + divide(firstNumber, zeroDivisor));

// Function Declaration for addition (hoisted and used above)
function add(a, b) {
    return a + b;
}
