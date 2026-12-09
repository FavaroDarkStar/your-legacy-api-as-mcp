import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerService } from "../application/customerService.ts";
import { registerListCustomersTool } from "./tools/listCustomers.ts";
import { registerCreateCustomerTool } from "./tools/createCustomer.ts";
import { registerGetCustomerTool } from "./tools/getCustomer.ts";
import { registerUpdateCustomerTool } from "./tools/updateCustomer.ts";
import { registerDeleteCustomerTool } from "./tools/deleteCustomer.ts";
import { registerListCustomersPrompt } from "./prompts/listCustomers.ts";
import { registerCreateCustomerPrompt } from "./prompts/createCustomer.ts";
import { registerGetCustomerPrompt } from "./prompts/getCustomer.ts";
import { registerUpdateCustomerPrompt } from "./prompts/updateCustomer.ts";
import { registerDeleteCustomerPrompt } from "./prompts/deleteCustomer.ts";
import { registerApiInfoResource } from "./resources/apiInfo.ts";

const BASE_URL = "http://localhost:9999/v1";
const service = new CustomerService(BASE_URL)


export const server = new McpServer({
    name: "@favaro/ew-customers-mcp",
    version: "0.0.1",
});

registerListCustomersTool(server, service)
registerCreateCustomerTool(server, service)
registerGetCustomerTool(server, service)
registerUpdateCustomerTool(server, service)
registerDeleteCustomerTool(server, service)
registerListCustomersPrompt(server)
registerCreateCustomerPrompt(server)
registerGetCustomerPrompt(server)
registerUpdateCustomerPrompt(server)
registerDeleteCustomerPrompt(server)
registerApiInfoResource(server, BASE_URL)
