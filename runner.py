# Python exercise harness. It supports the language subset used in these lessons.
import ast, builtins, contextlib, io, json

ALLOWED = {n: getattr(builtins, n) for n in (
    "abs", "all", "any", "bool", "enumerate", "float", "int", "len", "list",
    "max", "min", "range", "round", "str", "sum", "tuple", "type", "zip",
    "Exception", "ValueError", "TypeError",
)}
DENIED_NODES = (ast.Import, ast.ImportFrom, ast.Global, ast.Nonlocal, ast.ClassDef)

def execute(payload):
    source = payload["source"]
    if len(source) > 15000:
        return {"error": "Keep the program under 15,000 characters."}
    try:
        tree = ast.parse(source)
        for node in ast.walk(tree):
            if isinstance(node, DENIED_NODES):
                raise ValueError("Imports and advanced scope/class features are disabled in this practice editor.")
            if isinstance(node, ast.Attribute) and node.attr.startswith("_"):
                raise ValueError("Private attributes are disabled in this practice editor.")
            if isinstance(node, ast.Name) and node.id.startswith("__"):
                raise ValueError("Special internal names are disabled in this practice editor.")
        compiled = compile(tree, "<your program>", "exec")
    except (SyntaxError, ValueError) as e:
        return {"error": f"{type(e).__name__}: {e}"}
    found = {type(n).__name__ for n in ast.walk(tree)}
    found.update(n.func.id for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name))
    missing = [n for n in payload.get("need", []) if n not in found]
    results = []
    for test in payload["tests"]:
        output = io.StringIO()
        used = 0
        inputs = test.get("inputs", [])
        def input_fn(prompt=""):
            nonlocal used
            if used >= len(inputs):
                raise EOFError("Your program asked for more inputs than are available for this test.")
            value = str(inputs[used])
            used += 1
            return value
        def print_fn(*args, sep=" ", end="\n", **kwargs):
            if kwargs:
                raise ValueError("Only sep and end are supported for print in this editor.")
            value = sep.join(map(str, args)) + end
            if output.tell() + len(value) > 6000:
                raise ValueError("Too much output. Check whether your loop stops.")
            output.write(value)
        env = {"__builtins__": {**ALLOWED, "input":input_fn, "print":print_fn}}
        try:
            exec(compiled, env, env)
            actual = output.getvalue().strip()
            expected = test["out"].strip()
            state_ok = all(type(env.get(key)) is type(value) and env.get(key) == value for key,value in test.get("vars", {}).items())
            used_ok = test.get("used", len(inputs)) == used
            # Printed text is case-insensitive unless the exercise explicitly requires case.
            output_ok = actual == expected if test.get("caseSensitive", False) else actual.casefold() == expected.casefold()
            passed = output_ok and state_ok and used_ok
            reason = ("Check the value stored in the required variable." if not state_ok else
                      "Check how many times you ask for input." if not used_ok else
                      "Check the output." if not output_ok else "")
            results.append({"passed":passed, "actual":actual, "expected":expected, "inputs":inputs, "reason":reason})
        except BaseException as e:
            results.append({"passed":False, "actual":output.getvalue().strip(), "expected":test["out"], "inputs":inputs,
                           "reason":f"{type(e).__name__}: {e}"})
    return {"results":results, "missing":missing}
