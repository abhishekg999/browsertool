import { InterpreterClient } from "./client";

console.time("Total");

console.time("Create");
const client = await InterpreterClient.create();
console.timeEnd("Create");

export const test = async (client: InterpreterClient, id: string) => {
  console.time(`Execute ${id}`);
  const result = await client.py.exec(`print("Hello, world! ${id}")`);
  console.timeEnd(`Execute ${id}`);
  console.log(`Result ${id}:`, result);
};

const results = await Promise.all(
  Array.from({ length: 10 }, (_, i) => test(client, i.toString()))
);
console.log(results);

console.time("Cleanup");
await client.cleanup();
console.timeEnd("Cleanup");

console.log();
console.timeEnd("Total");
