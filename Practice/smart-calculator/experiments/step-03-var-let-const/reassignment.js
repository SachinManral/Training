// Step 3C: Reassignment of Existing Variables (var, let, and const)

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

// 1. Reassigning a `var` variable is permitted.
result1 = 40;
console.log("Reassigned result1 (var): " + result1);

// 2. Reassigning a `let` variable is permitted.
result2 = 15;
console.log("Reassigned result2 (let): " + result2);

// 3. Reassigning a `const` variable is NOT permitted.
// Running the line below intentionally throws:
// TypeError: Assignment to constant variable.
result3 = 500;
console.log("Reassigned result3 (const): " + result3);
