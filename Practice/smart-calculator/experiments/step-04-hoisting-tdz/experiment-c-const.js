// Step 4C: Variable Hoisting & Temporal Dead Zone (TDZ) with `const`

// `const` declarations are hoisted, but NOT initialized.
// Accessing `z` before its declaration line throws a ReferenceError
// because `z` is in the Temporal Dead Zone (TDZ).
console.log(z);
const z = 300;
