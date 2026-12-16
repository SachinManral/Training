// Step 3B: Redeclaration in the Same Scope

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

// 1. `var` allows redeclaration in the same scope without any error.
var result1 = add(50, 50);
console.log("Redeclared result1 (var): " + result1);

// 2. `let` does NOT allow redeclaration in the same scope.
// Uncomment the line below to see: SyntaxError: Identifier 'result2' has already been declared
// let result2 = subtract(50, 10);

// 3. `const` does NOT allow redeclaration in the same scope.
// Uncomment the line below to see: SyntaxError: Identifier 'result3' has already been declared
// const result3 = multiply(5, 5);

console.log("Current result2 (let): " + result2);
console.log("Current result3 (const): " + result3);
