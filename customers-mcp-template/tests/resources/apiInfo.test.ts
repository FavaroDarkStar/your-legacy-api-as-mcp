import { describe, it, after,before } from "node:test";
import assert from "assert";
import { Client } from "@modelcontextprotocol/sdk/client";
import { createTestClient } from "../helpers.ts";

describe('Customers Resources', () => {
    let client: Client
    before(async () => {
        client = await createTestClient()
    })
    after(async() => {
        await client.close()
    })

    it('should list the customers://api-info resource', async() => {
        const {resources} = await client.listResources()
        const info = resources.find(r=>r.uri === 'customers://api-info')
        assert.ok(
            info,
            'Shoud return an array of customers'
        )

        assert.deepStrictEqual(
            info.description, 
            'describer the customers rest API that this MCP server wraps',
            "description should be the same"
        )
    })
})