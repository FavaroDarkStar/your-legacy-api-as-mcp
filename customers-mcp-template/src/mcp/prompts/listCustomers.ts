import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerListCustomersPrompt(server: McpServer){
    server.registerPrompt(
        "list_customers_prompt",
        {
            description: "Prompt to list all customers",
        },
        () => ({
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: 'Please list all customers using the list_customers tool.',
                    }
                }
            ]
        })
    )
}
