import { describe, it, after, before } from 'node:test'
import assert from 'node:assert'
import { createTestClient } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'

describe('List customers prompt', async () => {
  let client: Client

  before(async () => {
    client = await createTestClient()
  })

  after(async () => {
    await client.close()
  })

  it('should return the list_customers_prompt', async () => {
    const result = await client.getPrompt({
      name: 'list_customers_prompt',
    })
    const text = result.messages[0].content
    assert.ok('text' in text && text.text.includes('list_customers'), 'Prompt should reference the list_customers tool')
  })
})
