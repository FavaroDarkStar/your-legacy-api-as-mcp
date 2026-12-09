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
                text: `This MCP server wraps the customers REST API at ${baseUrl}. Tools: list_customers, create_customer, get_customer, update_customer, delete_customer. Fields: _id, name, phone.`
            }]
        })
    )
}