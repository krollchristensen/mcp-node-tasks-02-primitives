import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { addTask, getAllTasks } from "./taskStore.js";

// Opret selve MCP-serveren.
// Hoste som Claude, Cursor eller MCP Inspector kan forbinde til denne server.
const server = new McpServer({
    name: "mcp-node-tasks-02-primitives",
    version: "1.0.0"
});

// Resource: læs alle tasks.
// En resource skal helst være read-only.
// Den giver AI'en viden, men ændrer ikke data.
server.registerResource(
    "all_tasks",
    "tasks://all",
    {
        title: "All tasks",
        description: "Læs alle tasks fra den lokale JSON-fil",
        mimeType: "application/json"
    },
    async (uri) => {
        const tasks = await getAllTasks();

        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "application/json",
                    text: JSON.stringify(tasks, null, 2)
                }
            ]
        };
    }
);

// Tool: opret en ny task.
// Et tool kan have side effects. Her skriver vi til data/tasks.json.
server.registerTool(
    "add_task",
    {
        title: "Add task",
        description: "Opretter en ny task i den lokale JSON-fil",
        inputSchema: {
            title: z.string().min(1).describe("Titlen på den nye task"),
            priority: z
                .enum(["low", "medium", "high"])
                .describe("Prioritet: low, medium eller high")
        }
    },
    async ({ title, priority }) => {
        const task = await addTask({ title, priority });

        return {
            content: [
                {
                    type: "text",
                    text: `Task oprettet: ${task.title} med prioritet ${task.priority}`
                }
            ]
        };
    }
);

// Prompt: fast arbejdsgang til task-analyse.
// Prompten ændrer ikke data. Den giver modellen en struktur for arbejdet.
server.registerPrompt(
    "analyze_tasks",
    {
        title: "Analyze tasks",
        description: "Giver en fast struktur til at analysere og prioritere tasks",
        argsSchema: {
            focus: z
                .string()
                .optional()
                .describe("Valgfrit fokus, fx deadline, prioritet eller næste skridt")
        }
    },
    ({ focus }) => {
        const selectedFocus = focus ?? "prioritet og næste skridt";

        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text:
                            `Læs tasklisten fra resource tasks://all.\n\n` +
                            `Analysér opgaverne med fokus på: ${selectedFocus}.\n\n` +
                            `Svar kort med:\n` +
                            `1. Hvilke tasks der haster mest\n` +
                            `2. Hvilken task der bør laves først\n` +
                            `3. Om der mangler information`
                    }
                }
            ]
        };
    }
);

// Stdio transport bruges til lokale MCP-servere.
// Vigtigt: Brug ikke console.log() i en stdio-server.
// stdout bruges til MCP/JSON-RPC-beskeder.
// Brug console.error() til logs, fordi det skriver til stderr.
const transport = new StdioServerTransport();

await server.connect(transport);

console.error("MCP task server kører via stdio");