# MCP node tasks 02 - primitives

Dette projekt er anden del af vores praktiske introduktion til Model Context Protocol, forkortet MCP.

I del 1 havde vi kun en almindelig Node.js-applikation, der læste en JSON-fil.

I denne del laver vi en rigtig MCP-server.

Serveren udstiller:

| Type | Navn | Funktion |
|---|---|---|
| Resource | `tasks://all` | Læser alle tasks |
| Tool | `add_task` | Opretter en ny task |
| Prompt | `analyze_tasks` | Giver en fast struktur til task-analyse |

## Formål

Efter denne del skal du kunne forklare:

- Hvad tools, resources og prompts er
- Hvorfor resources normalt er read-only
- Hvorfor tools kræver mere omtanke
- Hvordan MCP bruger stdio til lokal kommunikation
- Hvorfor man ikke må bruge `console.log()` i en stdio-baseret MCP-server
- Hvordan en MCP-server kan testes med MCP Inspector

## Projektstruktur

```text
mcp-node-tasks-02-primitives/
├── data/
│   └── tasks.json
├── src/
│   ├── server.js
│   └── taskStore.js
├── package.json
└── README.md