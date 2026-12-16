# Training

A collection of programming exercises, practice projects, and automation testing examples.

## Contents

| Folder | Description |
| --- | --- |
| `Abstraction`, `Encapsulation`, `Inheritance`, `Interface`, `Method Overriding`, `Polymorphism` | Java object-oriented programming concepts |
| `Assignments` | Java projects using common collection frameworks and data structures |
| `FileHandling` | File input and output exercises |
| `Javascript` | JavaScript fundamentals and small exercises |
| `Pack1`, `Pack2` | Java package examples |
| `Practice` | Additional Java and JavaScript practice programs |
| `playwright-practice` | Browser automation tests using Playwright and JavaScript |

## Getting Started

### Java

Install a JDK, open the folder for the exercise you want to run, and compile its source files. Some assignment folders include a README with specific compile and run commands.

### JavaScript

Install Node.js, then run an exercise with:

```powershell
node path/to/file.js
```

### Playwright

Open the Playwright project:

```powershell
cd playwright-practice
npm ci
npx playwright install
npx playwright test
```

Run tests with a visible browser:

```powershell
npx playwright test --headed
```

Open the HTML report:

```powershell
npx playwright show-report
```

See [playwright-practice/README.md](playwright-practice/README.md) for details.

## Notes

- Generated files, dependencies, local environment files, and test reports are excluded through `.gitignore`.
- Each assignment may have its own instructions.
