// Step 3A: Initial Declarations with var, let, and const

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

var result1 = add(10, 20);
let result2 = subtract(20, 10);
const result3 = multiply(10, 20);

console.log("Initial result1 (var): " + result1);
console.log("Initial result2 (let): " + result2);
console.log("Initial result3 (const): " + result3);
