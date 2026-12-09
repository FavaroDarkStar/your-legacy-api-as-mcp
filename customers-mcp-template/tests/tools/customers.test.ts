import { describe, it, after, before } from "node:test";
import assert from "assert";
import { randomUUID } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client";
import { createTestClient } from "../helpers.ts";
import { type CustomerMutation, type Customer, type CustomerUpdate } from "../../src/domain/customer.ts";

type CustomersResult = {structuredContent:  {customers: Customer[]}}
type CustomerResult = {structuredContent:  {customer: Customer | null}}
type CustomerMutationResult = {structuredContent:  CustomerMutation}

function uniqueCustomer() {
    const token = randomUUID().slice(0, 8)
    return {
        name: `MCP Plan ${token}`,
        phone: `9${token}`,
        fragment: token,
    }
}

function sameId(customer: Customer | null, id: string) {
    if (!customer) return false
    const value = customer._id ?? (customer as Customer & { id?: string }).id
    return value != null && String(value) === id
}


describe('Customers MCP Suite', () => {
    let client: Client
    before(async () => {
        client = await createTestClient()
    })
    after(async() => {
        await client.close()
    })

    async function create(customer: { name: string, phone: string }) {
        const result = await client.callTool({
            name: 'create_customer',
            arguments: customer
        }) as unknown as CustomerMutationResult

        assert.ok(result.structuredContent.id, 'Should contain id')
        assert.ok(result.structuredContent.message, 'Should contain message')
        return result.structuredContent.id as string
    }

    it('should list a created customer by _id', async() => {
        const customer = uniqueCustomer()
        const id = await create(customer)

        const result = await client.callTool({
            name: 'list_customers',
            arguments: {}
        }) as unknown as CustomersResult

        assert.ok(
            result.structuredContent.customers.some(item => sameId(item, id)),
            'Should include the created customer'
        )
    })

    it('should create and get a customer by _id, phone and name fragment', async() => {
        const customer = uniqueCustomer()
        const id = await create(customer)

        const byId = await client.callTool({
            name: 'get_customer',
            arguments: { _id: id }
        }) as unknown as CustomerResult

        assert.ok(sameId(byId.structuredContent.customer, id), 'Should return the created customer')
        assert.equal(byId.structuredContent.customer?.name, customer.name)
        assert.equal(byId.structuredContent.customer?.phone, customer.phone)

        const byPhone = await client.callTool({
            name: 'get_customer',
            arguments: { phone: customer.phone }
        }) as unknown as CustomerResult

        assert.ok(sameId(byPhone.structuredContent.customer, id), 'Should find the customer by phone')

        const byName = await client.callTool({
            name: 'get_customer',
            arguments: { name: customer.fragment }
        }) as unknown as CustomerResult

        assert.ok(sameId(byName.structuredContent.customer, id), 'Should find the customer by a unique name fragment')
    })

    it('should update a customer', async() => {
        const customer = uniqueCustomer()
        const id = await create(customer)
        const updated = {
            _id: id,
            name: `MCP Plan Updated ${customer.fragment}`,
            phone: `8${customer.fragment}`,
        }

        const result = await client.callTool({
            name: 'update_customer',
            arguments: updated as unknown as CustomerUpdate
        }) as unknown as CustomerMutationResult

        assert.ok(result.structuredContent.message, 'Should contain message')
        assert.equal(result.structuredContent.id, id)

        const fetched = await client.callTool({
            name: 'get_customer',
            arguments: { _id: id }
        }) as unknown as CustomerResult

        assert.equal(fetched.structuredContent.customer?.name, updated.name)
        assert.equal(fetched.structuredContent.customer?.phone, updated.phone)
    })

    it('should delete a customer', async() => {
        const customer = uniqueCustomer()
        const id = await create(customer)

        const result = await client.callTool({
            name: 'delete_customer',
            arguments: { _id: id }
        }) as unknown as CustomerMutationResult

        assert.equal(
            result.structuredContent.message,
            `User ${id} deleted!`,
            'Should show deleted message'
        )
        assert.equal(result.structuredContent.id, id)

        const fetched = await client.callTool({
            name: 'get_customer',
            arguments: { _id: id }
        }) as unknown as CustomerResult

        assert.equal(fetched.structuredContent.customer, null)
    })
})
