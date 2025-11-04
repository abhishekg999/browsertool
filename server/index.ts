import { InterpreterClient } from "./client";

console.time("Total");

console.time("Create");
const client = await InterpreterClient.create();
console.timeEnd("Create");

console.time("Execute 1");
const result1 = await client.py.exec(
  "import os; print(list(os.environ.keys()))",
);
console.timeEnd("Execute 1");
console.log("Result 1:", result1);

console.time("Execute 2");
const result2 = await client.py.exec("import math; print(f'Pi = {math.pi}')");
console.timeEnd("Execute 2");
console.log("Result 2:", result2);

console.time("Execute 3");
const result3 = await client.py.exec("jasdfkjaskdkfahk");
console.timeEnd("Execute 3");
console.log("Result 3:", result3);

console.time("Cleanup");
await client.cleanup();
console.timeEnd("Cleanup");

console.log();
console.timeEnd("Total");
