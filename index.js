/**
 * Host half of the balance-chip bundle: one read-only route that reports the
 * DeepSeek API-key wallet. The key never leaves the Host; the browser receives
 * only normalized wallet amounts.
 */

/** Exact path answered for the browser chip. */
const ROUTE_PATH = '/balance-chip/key-balance'
/** How long a successful key reading serves later requests. */
const CACHE_MS = 15000

/**
 * Answer one JSON body with no caching.
 * @param response - HTTP response owned by this handler.
 * @param status - HTTP status code.
 * @param body - JSON-serializable body.
 * @param headOnly - whether this answers HEAD and must omit the body.
 */
function sendJson(response, status, body, headOnly = false) {
  const text = JSON.stringify(body)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(text),
    'cache-control': 'no-store',
  })
  response.end(headOnly ? undefined : text)
}

/**
 * Read a platform wallet list through the API-key credential kind.
 * @param auth - `ctx.deepseekAuth`, or undefined when the composition lacks it.
 * @param signal - request lifetime; aborts the credential read and the fetch.
 * @returns normalized wallets, or an explicit non-ready status.
 */
async function readKeyBalance(auth, signal) {
  if (auth === undefined) return { status: 'unavailable' }
  let authorization
  try {
    authorization = await auth.authorize({
      consumer: 'balance-chip',
      accepts: ['api-key'],
      billing: 'api-key',
      destination: { path: '/user/balance' },
    }, signal)
  } catch (error) {
    return { status: 'failed', error: errorText(error) }
  }
  if (authorization === undefined) return { status: 'no-key' }
  let response
  try {
    response = await fetch(authorization.endpoint, {
      method: 'GET',
      headers: authorization.headers,
      redirect: 'error',
      signal,
    })
  } catch (error) {
    return { status: 'failed', error: errorText(error) }
  }
  if (!response.ok) return { status: 'failed', error: `HTTP ${response.status}` }
  let payload
  try {
    payload = await response.json()
  } catch (_error) {
    return { status: 'failed', error: 'invalid response' }
  }
  if (payload === null || typeof payload !== 'object') return { status: 'failed', error: 'invalid response' }
  const infos = Array.isArray(payload.balance_infos) ? payload.balance_infos : []
  const wallets = []
  const bonusWallets = []
  for (const info of infos) {
    if (info === null || typeof info !== 'object' || typeof info.currency !== 'string') continue
    if (typeof info.total_balance === 'string') wallets.push({ currency: info.currency, balance: info.total_balance })
    if (typeof info.granted_balance === 'string') bonusWallets.push({ currency: info.currency, balance: info.granted_balance })
  }
  return { status: 'ready', wallets, bonusWallets, available: payload.is_available === true }
}

/**
 * Describe a failure without echoing credentials.
 * @param error - thrown value.
 * @returns stable diagnostic text.
 */
function errorText(error) {
  if (error === null || error === undefined) return 'request failed'
  const code = typeof error.code === 'string' ? error.code : null
  const message = typeof error.message === 'string' && error.message !== '' ? error.message : null
  return [code, message].filter(Boolean).join(': ') || 'request failed'
}

/** @type {string[]} */
export const inject = ['webServer']

/**
 * Register the API-key balance route.
 * @param ctx - Host context with `webServer`; `deepseekAuth` is read optionally.
 */
export function apply(ctx) {
  let cached = null
  let cachedAt = 0

  /**
   * @param request - admitted HTTP request.
   * @param response - response owned by this handler.
   */
  const handler = async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { allow: 'GET, HEAD', 'cache-control': 'no-store' })
      response.end()
      return
    }
    const controller = new AbortController()
    response.on('close', () => { controller.abort() })
    const now = Date.now()
    if (cached !== null && now - cachedAt < CACHE_MS) {
      sendJson(response, 200, cached, request.method === 'HEAD')
      return
    }
    const auth = ctx.get('deepseekAuth')
    const body = await readKeyBalance(auth, controller.signal)
    if (body.status === 'ready' || body.status === 'no-key') {
      cached = body
      cachedAt = now
    }
    if (response.writableEnded) return
    sendJson(response, 200, body, request.method === 'HEAD')
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE_PATH,
    handler,
  }), 'balance: key balance route')
}
