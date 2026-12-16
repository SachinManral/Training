// Step 4A: Variable Hoisting with `var`

// `var` declarations are hoisted to the top of their scope and
// automatically initialized with `undefined`.
console.log(x); // Output: undefined
var x = 100;

console.log(x); // Output: 100
