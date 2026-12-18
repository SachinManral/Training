// Small, executable examples for the JavaScript fundamentals rubric.
export const inspectJavaScriptFundamentals = () => {
  // A function declaration is available before its textual declaration (hoisting).
  const declarationResult = declaredBeforeDefinition();

  function declaredBeforeDefinition() {
    return "function declaration is available before its definition";
  }

  // Function expressions are assigned to a variable and are not callable before initialization.
  const functionExpression = function () {
    return "function expression assigned before use";
  };
  const expressionResult = functionExpression();

  var functionScopedValue = "var is function-scoped";
  let blockScopedValue = "let is block-scoped";
  const constantValue = "const binding cannot be reassigned";
  let blockValueAfterScope = "not visible";
  {
    let temporary = "inside block";
    blockValueAfterScope = temporary;
  }

  const outerValue = "outer scope";
  const readScopeChain = () => `${outerValue} → inner function`;
  const restParameters = (...values) => values.reduce((total, value) => total + Number(value), 0);

  return {
    declarationResult,
    expressionResult,
    functionScopedValue,
    blockValueAfterScope,
    constantValue,
    scopeChainResult: readScopeChain(),
    restParameterTotal: restParameters("2", "3"),
  };
};
