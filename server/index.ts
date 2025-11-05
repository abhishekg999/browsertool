import { InterpreterClient } from "./client";

const client = await InterpreterClient.create();

console.log(await client.sh.exec(`pip install openai --user`));

const result = await client.py.exec(
  `
import openai
client = openai.OpenAI()
response = client.chat.completions.create(
  model="gpt-4o-mini",
  messages=[{"role": "user", "content": "Hello, world!"}]
)
print(response.choices[0].message.content)
`.trim(),
);

console.log(result);
await client.cleanup();
