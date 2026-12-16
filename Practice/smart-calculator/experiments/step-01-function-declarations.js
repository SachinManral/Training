// Step 1: Function Declarations & Full Hoisting
// Notice that we call all four functions BEFORE they are written in the file.

const additionResult = add(20, 10);
const subtractionResult = subtract(20, 10);
const multiplicationResult = multiply(20, 10);
const divisionResult = divide(20, 10);

console.log("Addition: " + additionResult);
console.log("Subtraction: " + subtractionResult);
console.log("Multiplication: " + multiplicationResult);
console.log("Division: " + divisionResult);

// Function Declarations are fully hoisted!
// Before JavaScript runs line 1, it scans the file and stores
// both the function name and its complete body in memory.
// That is why calling them above works without any error.

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    return a / b;
}
