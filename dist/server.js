"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const DB_PATH = path_1.default.join(__dirname, "../sample.db");
const server = new mcp_js_1.McpServer({
    name: "demo-server",
    version: "1.0.0",
});
server.tool("read_file", "Read and return the contents of a text file", { path: zod_1.z.string().describe("Absolute or relative path to the file") }, async ({ path: filePath }) => {
    if (!fs_1.default.existsSync(filePath)) {
        return { content: [{ type: "text", text: `Error: File '${filePath}' not found.` }] };
    }
    if (!fs_1.default.statSync(filePath).isFile()) {
        return { content: [{ type: "text", text: `Error: '${filePath}' is not a file.` }] };
    }
    const content = fs_1.default.readFileSync(filePath, "utf-8");
    return { content: [{ type: "text", text: content }] };
});
server.tool("query_database", "Run a SELECT query on the SQLite database and return results", { sql: zod_1.z.string().describe("A SELECT SQL query to execute") }, async ({ sql }) => {
    if (!sql.trim().toUpperCase().startsWith("SELECT")) {
        return { content: [{ type: "text", text: "Error: Only SELECT queries are allowed." }] };
    }
    try {
        const db = new better_sqlite3_1.default(DB_PATH, { readonly: true });
        const rows = db.prepare(sql).all();
        db.close();
        if (rows.length === 0)
            return { content: [{ type: "text", text: "No results found." }] };
        const headers = Object.keys(rows[0]);
        const separator = "-".repeat(headers.join(" | ").length);
        const lines = [
            headers.join(" | "),
            separator,
            ...rows.map((row) => headers.map((h) => String(row[h])).join(" | ")),
        ];
        return { content: [{ type: "text", text: lines.join("\n") }] };
    }
    catch (err) {
        return { content: [{ type: "text", text: `Database error: ${err.message}` }] };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
}
main();
