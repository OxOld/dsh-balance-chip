/**
 * Host route tests: mock the Loader context, the DeepSeek auth service, and
 * fetch, then drive the registered handler like the web server does.
 */
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { test } from 'node:test'
import { apply, inject } from '../index.js'

function fakeResponse() {
  const response = new EventEmitter()
  response.writableEnded = false
  response.status = null
  response.headers = null
  response.body = null
  response.writeHead = (status, headers) => {
    response.status = status
    response.headers = headers
  }
  response.end = (text) => {
    response.body = text
    response.writableEnded = true
  }
  return response
}

function registerFor(auth) {
  let route
  const ctx = {
    webServer: { register: candidate => { route = candidate; return () => {} } },
    effect: callback => callback(),
    get: name => (name === 'deepseekAuth' ? auth : undefined),
  }
  apply(ctx)
  assert.ok(route, 'the plugin registers a route')
  return route
}

async function call(route) {
  const response = fakeResponse()
  await route.handler({ method: 'GET' }, response)
  return { status: response.status, body: JSON.parse(response.body) }
}

const readyFetch = () => async () => ({
  ok: true,
  status: 200,
  json: async () => ({
    is_available: true,
    balance_infos: [
      { currency: 'CNY', total_balance: '110.00', granted_balance: '10.00', topped_up_balance: '100.00' },
      { currency: 'USD', total_balance: '1.50', granted_balance: '0', topped_up_balance: '1.50' },
    ],
  }),
})

test('declares the web server dependency', () => {
  assert.deepEqual(inject, ['webServer'])
})

test('projects the API-key wallet list', async () => {
  const seen = []
  const auth = {
    authorize: async request => {
      assert.deepEqual(request.accepts, ['api-key'])
      assert.deepEqual(request.destination, { path: '/user/balance' })
      return { kind: 'api-key', endpoint: 'https://api.deepseek.com/user/balance', headers: { authorization: 'Bearer test' } }
    },
  }
  globalThis.fetch = async (url, init) => {
    seen.push({ url, headers: init.headers })
    return readyFetch()()
  }
  const result = await call(registerFor(auth))
  assert.equal(result.status, 200)
  assert.equal(result.body.status, 'ready')
  assert.deepEqual(result.body.wallets, [
    { currency: 'CNY', balance: '110.00' },
    { currency: 'USD', balance: '1.50' },
  ])
  assert.deepEqual(result.body.bonusWallets, [
    { currency: 'CNY', balance: '10.00' },
    { currency: 'USD', balance: '0' },
  ])
  assert.equal(seen[0].url, 'https://api.deepseek.com/user/balance')
  assert.equal(seen[0].headers.authorization, 'Bearer test')
})

test('reports a missing key instead of failing', async () => {
  globalThis.fetch = async () => { throw new Error('fetch must not run without a credential') }
  const result = await call(registerFor({ authorize: async () => undefined }))
  assert.deepEqual(result.body, { status: 'no-key' })
})

test('maps HTTP failures without leaking headers', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) })
  const auth = {
    authorize: async () => ({ kind: 'api-key', endpoint: 'https://api.deepseek.com/user/balance', headers: { authorization: 'Bearer test' } }),
  }
  const result = await call(registerFor(auth))
  assert.deepEqual(result.body, { status: 'failed', error: 'HTTP 401' })
})

test('reports unavailable when the auth service is not mounted', async () => {
  globalThis.fetch = async () => { throw new Error('unexpected fetch') }
  const result = await call(registerFor(undefined))
  assert.deepEqual(result.body, { status: 'unavailable' })
})

test('serves a recent successful read from its cache', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return readyFetch()()
  }
  const auth = { authorize: async () => ({ kind: 'api-key', endpoint: 'https://api.deepseek.com/user/balance', headers: {} }) }
  const route = registerFor(auth)
  const first = await call(route)
  const second = await call(route)
  assert.equal(first.body.status, 'ready')
  assert.deepEqual(second.body, first.body)
  assert.equal(calls, 1)
})

test('refuses methods other than GET and HEAD', async () => {
  globalThis.fetch = async () => { throw new Error('unexpected fetch') }
  const response = fakeResponse()
  await registerFor(undefined).handler({ method: 'POST' }, response)
  assert.equal(response.status, 405)
  assert.equal(response.headers.allow, 'GET, HEAD')
  assert.equal(response.body, undefined)
})
