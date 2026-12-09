import { describe, it, after, before } from 'node:test'
import assert from 'node:assert'
import { createTestClient } from '../helpers.ts'
import { Client } from '@modelcontextprotocol/sdk/client'

describe('Delete customer prompt', async () => {
  let client: Client

  before(async () => {
    client = await createTestClient()
  })

  after(async () => {
    await client.close()
  })

  it('should return the delete_customer_prompt', async () => {
    const result = await client.getPrompt({
      name: 'delete_customer_prompt',
      arguments: { _id: 'abc123' },
    })
    const text = result.messages[0].content
    assert.ok('text' in text && text.text.includes('delete_customer'), 'Prompt should reference the delete_customer tool')
    assert.ok('text' in text && text.text.includes('abc123'), 'Prompt should include the _id')
  })
})
