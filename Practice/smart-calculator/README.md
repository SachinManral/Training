# Smart Calculator — Functions, Expressions & Hoisting

Welcome to the **Smart Calculator** learning laboratory. This project is designed to teach you how JavaScript handles **Function Declarations**, **Function Expressions**, **`var` / `let` / `const`**, **Hoisting**, and the **Temporal Dead Zone (TDZ)** through small, runnable experiments.

Before running each experiment, read the code, **predict** what will happen, record your guess in `notes.md`, and then run the command to verify.

---

## Project Structure

```text
smart-calculator/
├── README.md
├── notes.md
├── package.json
├── experiments/
│   ├── step-01-function-declarations.js
│   ├── step-02-function-expressions/
│   │   ├── experiment-a-before-initialization.js
│   │   └── experiment-b-after-initialization.js
│   ├── step-03-var-let-const/
│   │   ├── initial-declarations.js
│   │   ├── redeclaration.js
│   │   └── reassignment.js
│   └── step-04-hoisting-tdz/
│       ├── experiment-a-var.js
│       ├── experiment-b-let.js
│       └── experiment-c-const.js
└── calculator/
    └── smart-calculator.js
```

---

## Step 1 — Function Declarations

### 1. Objective
Learn how **Function Declarations** work and why they can be called before the line where they are written.

### 2. Concept Explanation
A **Function Declaration** starts with the `function` keyword followed by a name (for example, `function add(a, b) { ... }`).

Before JavaScript executes your code line by line, it does a quick preparation pass over the file. During this pass, it finds all Function Declarations and loads both their **names** and their **entire code** into memory. This behavior is called **full hoisting**. Because the function is already in memory before line 1 runs, you can call it at the top of the file even though it is written at the bottom.

### 3. Code Implementation
See [`experiments/step-01-function-declarations.js`](experiments/step-01-function-declarations.js):
```javascript
const additionResult = add(20, 10);
const subtractionResult = subtract(20, 10);
const multiplicationResult = multiply(20, 10);
const divisionResult = divide(20, 10);

console.log("Addition: " + additionResult);
console.log("Subtraction: " + subtractionResult);
console.log("Multiplication: " + multiplicationResult);
console.log("Division: " + divisionResult);

function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
function divide(a, b) { return a / b; }
```

### 4. Prediction Exercise
Before running the file: Will calling `add(20, 10)` on line 4 work or fail, since `function add(a, b)` is written further down? Write your prediction in `notes.md`.

### 5. Execution Command
```bash
node experiments/step-01-function-declarations.js
```
*(Or `npm run step1`)*

### 6. Expected Output
```text
Addition: 30
Subtraction: 10
Multiplication: 200
Division: 2
```

### 7. Explanation of Why It Happened
JavaScript fully hoisted all four Function Declarations during the preparation pass before running line 1. When `add(20, 10)` executed, the function was already ready in memory.

### 8. Key Learning Points
- Function Declarations (`function name() {}`) are **fully hoisted** (name + body).
- You can safely call a Function Declaration before its definition in the same scope.

---

## Step 2 — Function Expressions

### 1. Objective
Understand how **Function Expressions** stored in `const` variables behave differently from Function Declarations, and observe the **Temporal Dead Zone (TDZ)**.

### 2. Concept Explanation
A **Function Expression** creates a function and assigns it to a variable, like:
```javascript
const add = function (a, b) {
    return a + b;
};
```
Here, `add` is a `const` variable holding a function. Unlike Function Declarations, `const` variables are **not** ready to use before their line in the code. JavaScript knows the name `add` exists, but keeps it locked in a waiting area called the **Temporal Dead Zone (TDZ)** until execution reaches the `const add = ...` line. Trying to use it early causes a `ReferenceError`.

### 3. Code Implementation
- **Experiment A (Before Initialization):** [`experiments/step-02-function-expressions/experiment-a-before-initialization.js`](experiments/step-02-function-expressions/experiment-a-before-initialization.js)
- **Experiment B (After Initialization):** [`experiments/step-02-function-expressions/experiment-b-after-initialization.js`](experiments/step-02-function-expressions/experiment-b-after-initialization.js)

### 4. Prediction Exercise
1. In Experiment A, what error will occur when `add(20, 10)` is called before `const add = ...`?
2. In Experiment B, what will be printed when all four functions are called after they are initialized?

### 5. Execution Commands
```bash
node experiments/step-02-function-expressions/experiment-a-before-initialization.js
node experiments/step-02-function-expressions/experiment-b-after-initialization.js
```
*(Or `npm run step2a` and `npm run step2b`)*

### 6. Expected Output or Error
**Experiment A:**
```text
ReferenceError: Cannot access 'add' before initialization
```
**Experiment B:**
```text
Addition: 30
Subtraction: 10
Multiplication: 200
Division: 2
```

### 7. Explanation of Why It Happened
- In Experiment A, `add` is declared with `const`. During the preparation pass, JavaScript reserves the name `add` without a value and places it in the TDZ. Calling `add(20, 10)` before the `const` line violates the TDZ and throws `ReferenceError`.
- In Experiment B, each `const` variable is initialized with its function before being called, so all four operations succeed.

### 8. Key Learning Points
- Function Expressions follow the hoisting rules of the variable keyword (`const`, `let`, or `var`) used to store them.
- `const` variables cannot be accessed before their initialization line (TDZ).
- Always define Function Expressions **above** the code that calls them.

---

## Step 3 — `var`, `let`, and `const`

### 1. Objective
Compare how `var`, `let`, and `const` behave during **initial declaration**, **redeclaration**, and **reassignment**.

### 2. Concept Explanation
JavaScript provides three keywords to create variables:
- `var`: The older keyword. Function-scoped, allows redeclaration and reassignment, and initializes to `undefined` when hoisted.
- `let`: Modern keyword for values that may change. Block-scoped, allows reassignment, but **forbids** redeclaration in the same scope.
- `const`: Modern keyword for values that should not be reassigned. Block-scoped, **forbids** both redeclaration and reassignment, and must be initialized when declared.

#### Comparison Table: `var` vs `let` vs `const`

| Feature | `var` | `let` | `const` |
|---|---|---|---|
| **Redeclaration (same scope)** | Allowed | Not allowed (`SyntaxError`) | Not allowed (`SyntaxError`) |
| **Reassignment** | Allowed | Allowed | Not allowed (`TypeError`) |
| **Hoisting** | Hoisted and initialized as `undefined` | Hoisted, not initialized (TDZ) | Hoisted, not initialized (TDZ) |
| **Initialization** | Optional at declaration | Optional at declaration | Required at declaration (`SyntaxError`) |
| **Access before initialization** | Returns `undefined` | Throws `ReferenceError` | Throws `ReferenceError` |
| **Scope** | Function scope | Block scope (`{ ... }`) | Block scope (`{ ... }`) |

### 3. Code Implementation
- **Initial Declarations:** [`experiments/step-03-var-let-const/initial-declarations.js`](experiments/step-03-var-let-const/initial-declarations.js)
- **Redeclaration:** [`experiments/step-03-var-let-const/redeclaration.js`](experiments/step-03-var-let-const/redeclaration.js)
- **Reassignment:** [`experiments/step-03-var-let-const/reassignment.js`](experiments/step-03-var-let-const/reassignment.js)

### 4. Prediction Exercise
1. Which keyword allows `var result1 = ...` to be declared a second time in the same scope?
2. What happens in `reassignment.js` when `result3 = 500;` runs on a `const` variable?

### 5. Execution Commands
```bash
node experiments/step-03-var-let-const/initial-declarations.js
node experiments/step-03-var-let-const/redeclaration.js
node experiments/step-03-var-let-const/reassignment.js
```
*(Or `npm run step3-init`, `npm run step3-redeclare`, `npm run step3-reassign`)*

### 6. Expected Output or Error
**Initial Declarations:**
```text
Initial result1 (var): 30
Initial result2 (let): 10
Initial result3 (const): 200
```
**Redeclaration:**
```text
Redeclared result1 (var): 100
Current result2 (let): 10
Current result3 (const): 200
```
*(Uncommenting the `let` or `const` redeclaration lines in `redeclaration.js` produces a `SyntaxError: Identifier '...' has already been declared`.)*

**Reassignment:**
```text
Reassigned result1 (var): 40
Reassigned result2 (let): 15
TypeError: Assignment to constant variable.
```

### 7. Explanation of Why It Happened
- `var` permits redeclaration and reassignment, which can accidentally overwrite variables in larger programs.
- `let` permits reassignment (`result2 = 15`), but protects against accidental redeclaration.
- `const` protects against both redeclaration and reassignment—attempting `result3 = 500` throws a `TypeError`.

### 8. Key Learning Points
- Prefer `const` by default so variables cannot be accidentally reassigned.
- Use `let` only when you intentionally need to reassign a value later.
- Avoid `var` in modern JavaScript because of its loose scoping and redeclaration rules.

---

## Step 4 — Variable Hoisting and TDZ

### 1. Objective
Observe directly how `var`, `let`, and `const` behave when accessed **before** their declaration lines.

### 2. Concept Explanation
**Hoisting** means JavaScript records variable names in memory during its preparation pass before running any code.
- For `var`, JavaScript sets the initial placeholder value to `undefined`. So reading it early prints `undefined`.
- For `let` and `const`, JavaScript reserves the name but leaves it **uninitialized**. The period between the start of the scope and the variable's declaration line is called the **Temporal Dead Zone (TDZ)**. Reading a variable inside the TDZ throws a `ReferenceError` to catch bugs early.

### 3. Code Implementation
- **Experiment A (`var`):** [`experiments/step-04-hoisting-tdz/experiment-a-var.js`](experiments/step-04-hoisting-tdz/experiment-a-var.js)
- **Experiment B (`let`):** [`experiments/step-04-hoisting-tdz/experiment-b-let.js`](experiments/step-04-hoisting-tdz/experiment-b-let.js)
- **Experiment C (`const`):** [`experiments/step-04-hoisting-tdz/experiment-c-const.js`](experiments/step-04-hoisting-tdz/experiment-c-const.js)

### 4. Prediction Exercise
Predict the exact output or error for:
- `console.log(x); var x = 100;`
- `console.log(y); let y = 200;`
- `console.log(z); const z = 300;`

### 5. Execution Commands
```bash
node experiments/step-04-hoisting-tdz/experiment-a-var.js
node experiments/step-04-hoisting-tdz/experiment-b-let.js
node experiments/step-04-hoisting-tdz/experiment-c-const.js
```
*(Or `npm run step4a`, `npm run step4b`, `npm run step4c`)*

### 6. Expected Output or Error
- **Experiment A (`var`):**
  ```text
  undefined
  100
  ```
- **Experiment B (`let`):**
  ```text
  ReferenceError: Cannot access 'y' before initialization
  ```
- **Experiment C (`const`):**
  ```text
  ReferenceError: Cannot access 'z' before initialization
  ```

### 7. Explanation of Why It Happened
- In Experiment A, `var x` was hoisted and initialized to `undefined` before line 1 ran. After `x = 100` executed, the second `console.log(x)` printed `100`.
- In Experiments B and C, `y` and `z` were in the Temporal Dead Zone when `console.log` ran, so JavaScript stopped and threw a `ReferenceError`.

### 8. Key Learning Points
- All three (`var`, `let`, `const`) are hoisted, but only `var` is initialized to `undefined`.
- `let` and `const` stay in the TDZ until their declaration line runs.
- The TDZ helps prevent subtle bugs caused by using variables before they have real values.

---

## Step 5 — Final Smart Calculator

### 1. Objective
Combine everything learned—Function Declarations, Function Expressions, `var`, `let`, `const`, hoisting, and error handling—into one working Smart Calculator.

### 2. Concept Explanation
In `smart-calculator.js`:
- `add` is a **Function Declaration**, so we intentionally call it **before** its definition to demonstrate full hoisting.
- `subtract`, `multiply`, and `divide` are **`const` Function Expressions**, so we define them first and call them **after** initialization.
- `calculatorName` uses `const`, the two input numbers use `let`, and `additionResult` uses `var`.
- `divide` checks for `b === 0` so dividing by zero returns a clear message instead of JavaScript's `Infinity`.

### 3. Code Implementation
See [`calculator/smart-calculator.js`](calculator/smart-calculator.js).

### 4. Prediction Exercise
What will the calculator print for `20` and `10`? And what will it print when dividing `20` by `0`?

### 5. Execution Command
```bash
node calculator/smart-calculator.js
```
*(Or `npm run calculator`)*

### 6. Expected Output
```text
Calculator: Smart Calculator
First Number: 20
Second Number: 10
Addition: 30
Subtraction: 10
Multiplication: 200
Division: 2

Testing Division by Zero:
Division (20 / 0): Error: Cannot divide by zero.
```

### 7. Explanation of Why It Happened
- `add(firstNumber, secondNumber)` succeeded before `function add(a, b)` because Function Declarations are fully hoisted.
- `subtract`, `multiply`, and `divide` succeeded because they were called after their `const` Function Expressions were initialized.
- The `if (b === 0)` guard prevented `20 / 0` from returning `Infinity`.

### 8. Key Learning Points
- Mixing `const` Function Expressions (for predictable top-to-bottom flow) with clean input validation makes code reliable and easy to read.
- Understanding hoisting explains *why* `add` works above its definition while `const` expressions do not.

---

## Step 6 — Concept Check

Try answering all seven questions in `notes.md` **before** opening the answer section below!

1. What is the difference between a Function Declaration and a Function Expression?
2. Why can a Function Declaration be called before its definition?
3. Are Function Expressions hoisted? Explain precisely.
4. How does hoisting differ for `var`, `let` and `const`?
5. What is the Temporal Dead Zone?
6. Why does accessing a `var` variable before initialization return `undefined`, while accessing a `let` or `const` variable throws an error?
7. What is the difference between `ReferenceError` and `TypeError`?

---

### Concept Check Answers

<details>
<summary>Click to reveal answers after attempting the questions in notes.md</summary>

1. **Difference between Function Declaration and Function Expression:**
   - A **Function Declaration** (`function add(a, b) {}`) is a standalone statement that is fully hoisted with its name and body.
   - A **Function Expression** (`const add = function(a, b) {};`) creates a function and assigns it to a variable, so it follows that variable's hoisting rules and cannot be called before the assignment runs (when using `let`/`const`).

2. **Why a Function Declaration can be called before its definition:**
   - Before executing code line by line, JavaScript scans the scope and loads the entire Function Declaration (both name and body) into memory.

3. **Are Function Expressions hoisted? Explain precisely:**
   - The **variable** holding the Function Expression is hoisted, not the function assignment itself.
   - With `const` or `let`, the variable is in the Temporal Dead Zone until its line executes, throwing a `ReferenceError` if called early.
   - With `var`, the variable is hoisted as `undefined`, so calling it early throws a `TypeError` (`... is not a function`).

4. **How hoisting differs for `var`, `let`, and `const`:**
   - `var` is hoisted and automatically initialized with `undefined`.
   - `let` and `const` are hoisted, but remain **uninitialized** in the Temporal Dead Zone until execution reaches their declaration line.

5. **What is the Temporal Dead Zone (TDZ)?**
   - The TDZ is the zone from the start of a block/scope until the line where a `let` or `const` variable is declared and initialized. Accessing the variable inside this zone throws a `ReferenceError`.

6. **Why `var` returns `undefined` while `let`/`const` throw an error:**
   - JavaScript initializes `var` to `undefined` during memory setup. For `let` and `const`, JavaScript intentionally leaves them uninitialized until their line runs so that using a variable before it is ready fails loudly with a `ReferenceError` instead of silently using `undefined`.

7. **Difference between `ReferenceError` and `TypeError`:**
   - `ReferenceError` happens when JavaScript cannot access a variable (for example, it does not exist or is still inside the Temporal Dead Zone).
   - `TypeError` happens when a variable exists and is accessible, but you perform an invalid operation on its value or type (for example, reassigning a `const` variable or calling `undefined()` as a function).

</details>
