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

    it('should read the customers://api-info resource', async() => {
        const result = await client.readResource({ uri: 'customers://api-info' })
        const body = result.contents[0]
        assert.ok('text' in body, 'Resource should return text')
        if (!('text' in body)) return

        for (const expected of [
            'http://localhost:9999/v1',
            'list_customers',
            'create_customer',
            'get_customer',
            'update_customer',
            'delete_customer',
            '_id',
            'name',
            'phone',
        ]) {
            assert.ok(body.text.includes(expected), `Resource text should include ${expected}`)
        }
    })
})