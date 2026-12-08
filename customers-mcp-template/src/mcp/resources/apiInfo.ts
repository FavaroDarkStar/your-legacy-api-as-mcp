import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerApiInfoResource(
    server: McpServer,
    baseUrl: string
){
    server.registerResource(
        "customers://api-info",
        "customers://api-info",
        {
            description: "describer the customers rest API that this MCP server wraps"
        },
        () => ({
            contents: [{
                uri: "customers://api-info",
                mimeType: "text/plain",
                text: `This MCP server wraps the customers REST API at ${baseUrl}`
            }]
        })
    )
}