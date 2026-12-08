import { describe, it, after,before } from "node:test";
import assert from "assert";
import { Client } from "@modelcontextprotocol/sdk/client";
import { createTestClient } from "../helpers.ts";
import { type CreatedCustomer, type Customer } from "../../src/domain/customer.ts";

type CustomersResult = {structuredContent:  {customers: Customer[]}}
type CustomerResult = {structuredContent:  {customer: Customer}}
type CreatedCustomerResult = {structuredContent:  CreatedCustomer}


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
  
    it('should create a customers', async() => {
        const customer = {
            name: 'Teste MCP',
            phone: '1234567890'
        }
        const result = await client.callTool({
            name: 'create_customers',
            arguments: {
                name:  customer.name,
                phone: customer.phone
            }
        }) as unknown as CreatedCustomerResult

        assert.ok(
            result.structuredContent.id,
            'Should contain id'
        )
        assert.deepStrictEqual(
            result.structuredContent.message,
            `user ${customer.name} created!`
        )
    })
    
    it('should create a customers', async() => {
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
})