// Step 2A: Function Expressions — Calling Before Initialization (Intentional Error)
// Here, functions are stored inside `const` variables (Function Expressions).

// Calling `add` before its `const` line triggers a ReferenceError.
// Why? Because `const` variables are hoisted WITHOUT a value and stay
// inside the Temporal Dead Zone (TDZ) until JavaScript reaches their line.
console.log("Addition:", add(20, 10));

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
