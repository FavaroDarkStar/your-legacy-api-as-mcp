import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerQuerySchema } from "../../domain/customer.ts";

export function registerGetCustomerPrompt(server: McpServer){
    server.registerPrompt(
        "get_customer_prompt",
        {
            description: "Prompt to search a customer using any combination of _id, name or phone number",
            argsSchema: CustomerQuerySchema.shape
        },
        (query) => ({
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: `Please find the customer matching the following query using the get_customer tool.\nQuery: ${JSON.stringify(query)}`,
                    }
                }
            ]
        })
    )
}
