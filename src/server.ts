import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const DB_PATH = path.join(__dirname, "../sample.db");

const server = new McpServer({
  name: "demo-server",
  version: "1.0.0",
});

server.tool(
  "read_file",
  "Read and return the contents of a text file",
  { path: z.string().describe("Absolute or relative path to the file") },
  async ({ path: filePath }) => {
    if (!fs.existsSync(filePath)) {
      return { content: [{ type: "text", text: `Error: File '${filePath}' not found.` }] };
    }
    if (!fs.statSync(filePath).isFile()) {
      return { content: [{ type: "text", text: `Error: '${filePath}' is not a file.` }] };
    }
    const content = fs.readFileSync(filePath, "utf-8");
    return { content: [{ type: "text", text: content }] };
  }
);

server.tool(
  "query_database",
  "Run a SELECT query on the SQLite database and return results",
  { sql: z.string().describe("A SELECT SQL query to execute") },
  async ({ sql }) => {
    if (!sql.trim().toUpperCase().startsWith("SELECT")) {
      return { content: [{ type: "text", text: "Error: Only SELECT queries are allowed." }] };
    }
    try {
      const db = new Database(DB_PATH, { readonly: true });
      const rows = db.prepare(sql).all() as Record<string, unknown>[];
      db.close();

      if (rows.length === 0) return { content: [{ type: "text", text: "No results found." }] };

      const headers = Object.keys(rows[0]);
      const separator = "-".repeat(headers.join(" | ").length);
      const lines = [
        headers.join(" | "),
        separator,
        ...rows.map((row) => headers.map((h) => String(row[h])).join(" | ")),
      ];
      return { content: [{ type: "text", text: lines.join("\n") }] };
    } catch (err) {
      return { content: [{ type: "text", text: `Database error: ${(err as Error).message}` }] };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main();
