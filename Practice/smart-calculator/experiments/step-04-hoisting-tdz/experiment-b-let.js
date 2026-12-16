// Step 4B: Variable Hoisting & Temporal Dead Zone (TDZ) with `let`

// `let` declarations are hoisted, but NOT initialized.
// Accessing `y` before its declaration line throws a ReferenceError
// because `y` is in the Temporal Dead Zone (TDZ).
console.log(y);
let y = 200;
