// Step 2B: Function Expressions — Calling After Initialization
// All four operations are defined as Function Expressions using `const`.

const add = function (a, b) {
    return a + b;
};

const subtract = function (a, b) {
    return a - b;
};

const multiply = function (a, b) {
    return a * b;
};

const divide = function (a, b) {
    return a / b;
};

// Now that each `const` variable has been initialized, calling them works cleanly.
const additionResult = add(20, 10);
const subtractionResult = subtract(20, 10);
const multiplicationResult = multiply(20, 10);
const divisionResult = divide(20, 10);

console.log("Addition: " + additionResult);
console.log("Subtraction: " + subtractionResult);
console.log("Multiplication: " + multiplicationResult);
console.log("Division: " + divisionResult);
