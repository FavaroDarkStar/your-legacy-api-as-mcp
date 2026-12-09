import { describe, it, after,before } from "node:test";
import assert from "assert";
import { Client } from "@modelcontextprotocol/sdk/client";
import { createTestClient } from "../helpers.ts";
import { type CustomerMutation, type Customer, type CustomerUpdate } from "../../src/domain/customer.ts";

type CustomersResult = {structuredContent:  {customers: Customer[]}}
type CustomerResult = {structuredContent:  {customer: Customer}}
type CustomerMutationResult = {structuredContent:  CustomerMutation}


describe('Customers MCP Suite', () => {
    let client: Client
    before(async () => {
        client = await createTestClient()
    })
    after(async() => {
        await client.close()
    })

    it('should list all customers', async() => {
        const result = await client.callTool({
            name: 'list_customers',
            arguments: {}
        }) as unknown as CustomersResult
        assert.ok(
            Array.isArray(result.structuredContent.customers),
            'Should return an array of customers'
        )
    })
  
    it('should create and get a customer', async() => {
        const customer = {
            name: 'Teste MCP',
            phone: '1234567890'
        }

        await client.callTool({
            name: 'create_customers',
            arguments: customer
        })


        const result = await client.callTool({
            name: 'get_customer',
            arguments: {
                name: 'Tes'
            }
        }) as unknown as CustomerResult

        assert.ok(
            result.structuredContent.customer._id,
            'Should contain id'
        )
        assert.deepStrictEqual(
            result.structuredContent.customer.name,
            customer.name
        )
    })

    it('should update a customer', async() => {
        const customer = {
            name: 'Teste MCP Create',
            phone: '1234567890'
        }

        const { structuredContent: { id } } = await client.callTool({
            name: 'create_customers',
            arguments: customer
        }) as unknown as CustomerMutationResult

        const result = await client.callTool({
            name: 'update_customer',
            arguments: {
                _id: id,
                name: 'Teste MCP Updated',
                phone: '0987654321'
            } as unknown as CustomerUpdate
        }) as unknown as CustomerMutationResult



        assert.ok(
            result.structuredContent.message,
            'Should contain message'
        )
        assert.deepStrictEqual(
            result.structuredContent.id,
            id
        )
    })

    it('should delete a customer', async() => {
        const customer = {
            name: 'Teste MCP Create',
            phone: '1234567890'
        }

        const { structuredContent: { id } } = await client.callTool({
            name: 'create_customers',
            arguments: customer
        }) as unknown as CustomerMutationResult

        const result = await client.callTool({
            name: 'delete_customer',
            arguments: {
                _id: id,
            } as unknown as CustomerMutation
        }) as unknown as CustomerMutationResult

        assert.deepStrictEqual(
            result.structuredContent.message,
            `User ${id} deleted!`,
            'Should show deleted message'
        )

        assert.equal(
            result.structuredContent.id,
            id
        )
    })
})