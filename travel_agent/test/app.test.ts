import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { MockLanguageModelV4 } from 'ai/test'

process.env.TRAVEL_TOKEN_ANNA = 'token-anna'
process.env.TRAVEL_TOKEN_BEN = 'token-ben'
const { createApp } = await import('../src/app.ts')
const { travelTools } = await import('../src/tools/index.ts')

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
}
const model = new MockLanguageModelV4({
  doGenerate: async () => ({
    content: [{ type: 'text', text: 'Take the <fast> train.' }],
    finishReason: { unified: 'stop', raw: 'stop' },
    usage,
    warnings: [],
  }),
})

let server: ReturnType<ReturnType<typeof createApp>['listen']>
let base = ''
before(async () => {
  server = createApp({ model, skills: [], phrases: [] }).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
after(() => server.close())

function call(path: string, user: string, body?: unknown) {
  return fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer token-${user}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
}

test('questions are answered for signed-in travellers', async () => {
  assert.equal((await call('/api/ask', 'nobody', { question: 'How?' })).status, 401)
  const reply = (await (await call('/api/ask', 'anna', { question: 'How?' })).json()) as { page: number; text: string }
  assert.equal(reply.text, 'Take the <fast> train.')
  assert.equal((await call(`/pages/${reply.page}/print`, 'ben')).status, 404)
  assert.match(await (await call(`/pages/${reply.page}/print`, 'anna')).text(), /&#60;fast&#62;/)
})

test('a trip is planned', async () => {
  assert.equal((await call('/api/plan', 'anna', { request: 'Oslo, two days', steps: 3 })).status, 200)
})

test('tools', async () => {
  const tools = travelTools('anna')
  const options = { toolCallId: '1', messages: [], context: {} } as never
  assert.equal(await tools.convert.execute!({ amount: 10, from: 'EUR', to: 'NOK' }, options), 116)
  assert.equal(await tools.calculate.execute!({ formula: '(120 + 80) * 3' }, options), '600')
  assert.equal(await tools.showBooking.execute!({ id: 2 }, options), 'no such booking')
})
