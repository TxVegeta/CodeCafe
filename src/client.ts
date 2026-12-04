import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "path";

const client = new Client({ name: "demo-client", version: "1.0.0" });

const transport = new StdioClientTransport({
  command: "npx",
  args: ["tsx", path.join(__dirname, "server.ts")],
});

async function callTool(name: string, args: Record<string, string>) {
  const res = await client.callTool({ name, arguments: args });
  const text = (res.content as { type: string; text: string }[])
    .map((c) => c.text)
    .join("\n");
  console.log(`\n🔧 Tool: ${name}`);
  console.log(`📥 Args: ${JSON.stringify(args)}`);
  console.log(`📤 Result:\n${text}`);
}

async function main() {
  await client.connect(transport);
  console.log("✅ Connected to MCP server\n");

  const { tools } = await client.listTools();
  console.log("📋 Available tools:", tools.map((t) => t.name).join(", "));

  await callTool("read_file", { path: "notes.txt" });

  await callTool("query_database", {
    sql: "SELECT * FROM employees",
  });

  await callTool("query_database", {
    sql: "SELECT name, price FROM products WHERE price > 50 ORDER BY price DESC",
  });

  await client.close();
}

main().catch(console.error);
