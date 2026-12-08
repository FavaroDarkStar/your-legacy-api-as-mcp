import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerHttpClient } from "../infrastructure/customerHttpClient.ts";
import { CustomerService } from "../application/customerService.ts";
import { registerListCustomersTool } from "./tools/listCustomers.ts";
import { registerApiInfoResource } from "./resources/apiInfo.ts";
import { registerCreateCustomersTool } from "./tools/createCustomer.ts";
import { registerGetCustomerTool } from "./tools/getCustomer.ts";
import { registerFindCustomerPrompt } from "./prompts/findCustomer.ts";

const BASE_URL = "http://localhost:9999/v1";
const service = new CustomerService(BASE_URL)


export const server = new McpServer({
    name: "@favaro/ew-customers-mcp",
    version: "0.0.1",
});

registerListCustomersTool(server, service)
registerCreateCustomersTool(server, service)
registerGetCustomerTool(server, service)
registerFindCustomerPrompt(server)
registerApiInfoResource(server, BASE_URL)