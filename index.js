/**
 * Host half of the general-project bundle.
 *
 * The visual project manager and the MCP client both use the repository's
 * existing Python entry point. This half proxies whitelisted project
 * endpoints to `cli.py call` and hosts the confirmation bridge that lets the
 * script ask for confirmation in a DSH dialog. Authentication and validation
 * stay in the existing script.
 */

import { spawn } from 'node:child_process'
import http from 'node:http'
import { randomUUID } from 'node:crypto'

export const inject = ['webServer']

const API_PREFIX = '/dsh-gp/api'
const MAX_BODY_BYTES = 1024 * 1024
const MAX_OUTPUT_BYTES = 32 * 1024 * 1024

// Loopback-only bridge used by the Python script to ask for confirmation.
// The port is mirrored in cordis.patch.yml as GENERAL_PROJECT_CONFIRM_URL for
// the MCP process; the UI half reaches the same queue through /dsh-gp/api.
const CONFIRM_PORT = 47813
const CONFIRM_PATH = '/confirm'
const CONFIRM_WAIT_MS = 25000
const CONFIRM_TTL_MS = 9 * 60 * 1000
const CONFIRM_ORPHAN_GRACE_MS = 2500
const CONFIRM_MAX_BODY_BYTES = 64 * 1024
const CONFIRM_MAX_ROWS = 40
const CONFIRM_MAX_LABEL = 40
const CONFIRM_MAX_VALUE = 4000

const READ_ENDPOINTS = new Set([
  'project/list',
  'project/get',
  'task/query',
  'task/get',
  'mine/list',
  'timeline/query',
  'comment/list',
  'attachment/list',
  'attachment/read',
  'trash/list',
  'trash/preview',
])

const WRITE_ENDPOINTS = new Set([
  'project/create',
  'project/settings',
  'task/create',
  'task/create-batch',
  'task/update',
  'task/move',
  'comment/create',
  'attachment/upload',
  'trash/delete',
  'trash/restore',
])

class ApiError extends Error {
  constructor(code, message, status = 400) {
    super(message)
    this.code = code
    this.status = status
  }
}

class CliError extends Error {}

function sanitizeConfirmation(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('confirmation payload must be an object')
  }
  const action = typeof payload.action === 'string' ? payload.action.trim().slice(0, 80) : ''
  const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 80) : ''
  if (action === '' && title === '') throw new Error('confirmation title is required')
  const rows = []
  for (const row of Array.isArray(payload.rows) ? payload.rows.slice(0, CONFIRM_MAX_ROWS) : []) {
    if (row === null || typeof row !== 'object') continue
    const label = typeof row.label === 'string' ? row.label.trim().slice(0, CONFIRM_MAX_LABEL) : ''
    const raw = typeof row.value === 'string' ? row.value.trim() : ''
    if (label === '' || raw === '') continue
    rows.push({ label, value: raw.length > CONFIRM_MAX_VALUE ? raw.slice(0, CONFIRM_MAX_VALUE - 1) + '…' : raw })
  }
  return { action, title, rows }
}

function requireText(value, name) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`general-project: config.${name} is required`)
  }
  return value.trim()
}

function requirePositive(value, name, fallback) {
  if (value === undefined || value === null) return fallback
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new Error(`general-project: config.${name} must be a positive number`)
  }
  return value
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buffer.length
    if (total > MAX_BODY_BYTES) throw new ApiError('bad-request', 'request body too large', 400)
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  if (text.trim() === '') return {}
  let value
  try {
    value = JSON.parse(text)
  } catch {
    throw new ApiError('bad-request', 'request body is not valid JSON', 400)
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError('bad-request', 'request body must be a JSON object', 400)
  }
  return value
}

function writeJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

function writeOk(res, value) {
  writeJson(res, 200, { ok: true, value })
}

function writeError(res, error) {
  if (error instanceof ApiError) {
    writeJson(res, error.status, { ok: false, error: { code: error.code, message: error.message } })
    return
  }
  writeJson(res, 502, {
    ok: false,
    error: {
      code: error instanceof CliError ? 'project-cli-error' : 'internal',
      message: error instanceof Error ? error.message : String(error),
    },
  })
}

function isLoopbackHostname(hostname) {
  if (hostname === 'localhost' || hostname === '[::1]') return true
  const parts = hostname.split('.')
  return (
    parts.length === 4
    && parts[0] === '127'
    && parts.every(part => /^\d{1,3}$/.test(part) && Number(part) <= 255)
  )
}

function isTrustedApiRequest(request) {
  const host = request.headers?.host
  if (typeof host !== 'string' || host === '') return false
  let hostname
  try {
    hostname = new URL(`http://${host}`).hostname
  } catch {
    return false
  }
  if (!isLoopbackHostname(hostname)) return false
  if (request.headers?.['sec-fetch-site'] === 'cross-site') return false
  const origin = request.headers?.origin
  if (origin === undefined || origin === '') return true
  try {
    return new URL(origin).hostname === hostname
  } catch {
    return false
  }
}

function requireProjectBody(payload) {
  const body = payload.body
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError('bad-request', 'body must be a JSON object')
  }
  return body
}

function requireEndpoint(payload, allowed, mode) {
  const endpoint = payload.endpoint
  if (typeof endpoint !== 'string' || !allowed.has(endpoint)) {
    throw new ApiError('bad-request', `unsupported ${mode} endpoint`)
  }
  return endpoint
}

function cleanCliOutput(text) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const noise = /^(Downloading|Downloaded|Installed|Resolved|Building|Using CPython|Creating virtual environment|Updated |Prepared )\b/i
  const relevant = lines.filter(line => !noise.test(line))
  return (relevant.length > 0 ? relevant.join('\n') : lines.join('\n')).slice(-6000)
}

export function apply(ctx, config = {}) {
  const repoPath = requireText(config.repoPath, 'repoPath')
  const scriptPath = requireText(config.scriptPath, 'scriptPath')
  const uvPath = requireText(config.uvPath, 'uvPath')
  const gatewayUrl = requireText(config.gatewayUrl, 'gatewayUrl').replace(/\/+$/, '')
  const profile = typeof config.profile === 'string' && config.profile.trim() !== ''
    ? config.profile.trim()
    : 'general-project'
  const readTimeoutMs = requirePositive(config.readTimeoutMs, 'readTimeoutMs', 180000)
  const attachmentTimeoutMs = requirePositive(config.attachmentTimeoutMs, 'attachmentTimeoutMs', 300000)
  const writeTimeoutMs = requirePositive(config.writeTimeoutMs, 'writeTimeoutMs', 600000)

  const confirmUrl = `http://127.0.0.1:${CONFIRM_PORT}${CONFIRM_PATH}`
  const childEnv = {
    ...process.env,
    GATEWAY_URL: gatewayUrl,
    GENERAL_PROJECT_PROFILE: profile,
    GENERAL_PROJECT_CONFIRM_URL: confirmUrl,
    PYTHONUTF8: '1',
    PYTHONIOENCODING: 'utf-8',
  }

  let disposed = false
  let tail = Promise.resolve()
  const children = new Set()

  // One FIFO queue of writes waiting for a human decision in the DSH dialog.
  const pendingConfirmations = []
  const confirmWaiters = new Set()
  let confirmServer = null

  function publicConfirmation(entry) {
    return { id: entry.id, action: entry.action, title: entry.title, rows: entry.rows, expiresAt: entry.expiresAt }
  }

  function armOrphanCheck(entry) {
    if (entry.orphanTimer) clearTimeout(entry.orphanTimer)
    entry.orphanTimer = setTimeout(() => {
      if (pendingConfirmations[0] === entry && !entry.delivered && confirmWaiters.size === 0) {
        settleConfirmation(entry, false, 'unavailable')
      }
    }, CONFIRM_ORPHAN_GRACE_MS)
  }

  function settleConfirmation(entry, approved, reason) {
    const index = pendingConfirmations.indexOf(entry)
    if (index === -1) return false
    pendingConfirmations.splice(index, 1)
    clearTimeout(entry.ttlTimer)
    if (entry.orphanTimer) clearTimeout(entry.orphanTimer)
    entry.resolve({
      decision: approved ? 'approved' : 'rejected',
      reason: reason || (approved ? 'approved' : 'cancelled'),
    })
    const next = pendingConfirmations[0]
    if (next && !next.delivered && confirmWaiters.size === 0) armOrphanCheck(next)
    return true
  }

  function wakeConfirmWaiters() {
    for (const wake of [...confirmWaiters]) {
      confirmWaiters.delete(wake)
      try { wake() } catch { /* the waiting handler removes its own references */ }
    }
  }

  function enqueueConfirmation(clean) {
    const entry = {
      id: randomUUID(), ...clean,
      createdAt: Date.now(), expiresAt: Date.now() + CONFIRM_TTL_MS,
      delivered: false, resolve: null, ttlTimer: null, orphanTimer: null,
    }
    const decision = new Promise(resolve => { entry.resolve = resolve })
    entry.ttlTimer = setTimeout(() => { settleConfirmation(entry, false, 'timeout') }, CONFIRM_TTL_MS)
    pendingConfirmations.push(entry)
    if (pendingConfirmations.length === 1) armOrphanCheck(entry)
    wakeConfirmWaiters()
    return { entry, decision }
  }

  function requestConfirmation(payload) {
    return enqueueConfirmation(sanitizeConfirmation(payload)).decision
  }

  function answerConfirmation(payload) {
    const id = typeof payload.id === 'string' ? payload.id : ''
    const entry = pendingConfirmations.find(item => item.id === id)
    if (!entry) return { resolved: false }
    const approved = payload.approved === true
    settleConfirmation(entry, approved, approved ? 'approved' : 'cancelled')
    return { resolved: true, approved }
  }

  async function waitForConfirmation(req, res) {
    if (pendingConfirmations.length === 0) {
      await new Promise(resolve => {
        let timer = null
        let done = false
        const finish = () => {
          if (done) return
          done = true
          if (timer) clearTimeout(timer)
          confirmWaiters.delete(wake)
          res.removeListener('close', onClose)
          resolve()
        }
        const wake = () => finish()
        const onClose = () => finish()
        confirmWaiters.add(wake)
        res.on('close', onClose)
        timer = setTimeout(finish, CONFIRM_WAIT_MS)
      })
    }
    if (res.destroyed || res.writableEnded) return
    const entry = pendingConfirmations[0]
    if (!entry) { writeOk(res, { pending: null }); return }
    entry.delivered = true
    if (entry.orphanTimer) { clearTimeout(entry.orphanTimer); entry.orphanTimer = null }
    writeOk(res, { pending: publicConfirmation(entry) })
  }

  function createConfirmBridge() {
    const server = http.createServer((req, res) => {
      const respond = (status, body) => {
        if (res.writableEnded || res.destroyed) return
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(body))
      }
      let pathname = ''
      try { pathname = new URL(req.url ?? '/', 'http://bridge.internal').pathname } catch { /* keep empty */ }
      if (req.method !== 'POST' || pathname !== CONFIRM_PATH) { respond(404, { error: 'not-found' }); return }
      const chunks = []
      let total = 0
      let overflow = false
      req.on('data', chunk => {
        if (overflow) return
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
        total += buffer.length
        if (total > CONFIRM_MAX_BODY_BYTES) { overflow = true; respond(413, { error: 'too-large' }); return }
        chunks.push(buffer)
      })
      req.on('error', () => { respond(400, { error: 'bad-request' }) })
      req.on('end', () => {
        if (overflow) return
        let payload
        try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { respond(400, { error: 'bad-json' }); return }
        let clean
        try { clean = sanitizeConfirmation(payload) } catch (error) {
          respond(400, { error: error instanceof Error ? error.message : 'bad-request' })
          return
        }
        if (disposed) { respond(503, { error: 'unavailable' }); return }
        const { entry, decision } = enqueueConfirmation(clean)
        let clientGone = false
        // The script was stopped while waiting: withdraw the dialog.
        res.on('close', () => {
          if (!res.writableEnded) { clientGone = true; settleConfirmation(entry, false, 'aborted') }
        })
        decision.then(result => { if (!clientGone) respond(200, result) })
      })
    })
    server.on('error', error => {
      console.error(`[general-project] confirmation bridge unavailable: ${error instanceof Error ? error.message : String(error)}`)
    })
    server.listen(CONFIRM_PORT, '127.0.0.1', () => {
      try { server.unref() } catch { /* keep referenced when unref is unavailable */ }
    })
    return server
  }

  confirmServer = createConfirmBridge()
  ctx.effect(() => () => {
    for (const entry of [...pendingConfirmations]) settleConfirmation(entry, false, 'unavailable')
    wakeConfirmWaiters()
    if (confirmServer) {
      try { confirmServer.close() } catch { /* already closed */ }
      confirmServer = null
    }
  }, 'general-project: DSH confirmation bridge')

  const setup = {
    gatewayUrl,
    repoPath,
    scriptPath,
    profile,
    loginCommand: `& "${uvPath}" run --script "${scriptPath}" login --server ${gatewayUrl}`,
  }

  function enqueue(task) {
    const run = tail.then(task, task)
    tail = run.catch(() => {})
    return run
  }

  /**
   * Run one uv child at a time. Serialization prevents two concurrent CLI
   * processes from refreshing the same local login record at once.
   */
  function spawnUv(args, input, timeoutMs) {
    return enqueue(() => new Promise((resolve, reject) => {
      if (disposed) {
        reject(new ApiError('unavailable', '通用项目管理插件正在卸载', 503))
        return
      }
      let child
      try {
        child = spawn(uvPath, args, {
          cwd: repoPath,
          env: childEnv,
          windowsHide: true,
          stdio: [input === null ? 'ignore' : 'pipe', 'pipe', 'pipe'],
        })
      } catch (error) {
        reject(new CliError(`无法启动 uv：${error instanceof Error ? error.message : String(error)}`))
        return
      }
      children.add(child)
      let settled = false
      let stdoutBytes = 0
      let stderrBytes = 0
      const stdout = []
      const stderr = []
      let timer

      const finish = (error, value) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        children.delete(child)
        if (error) reject(error)
        else resolve(value)
      }

      timer = setTimeout(() => {
        try { child.kill() } catch { /* already exited */ }
        finish(new CliError(`项目脚本在 ${Math.round(timeoutMs / 1000)} 秒内没有完成，已停止等待`))
      }, timeoutMs)

      child.stdout.on('data', chunk => {
        stdoutBytes += chunk.length
        if (stdoutBytes > MAX_OUTPUT_BYTES) {
          try { child.kill() } catch { /* already exited */ }
          finish(new CliError('项目脚本返回的内容过大'))
          return
        }
        stdout.push(chunk)
      })
      child.stderr.on('data', chunk => {
        stderrBytes += chunk.length
        if (stderrBytes <= MAX_OUTPUT_BYTES) stderr.push(chunk)
      })
      if (child.stdin !== null) {
        child.stdin.on('error', () => { /* the child may exit before reading stdin */ })
      }
      child.on('error', error => finish(new CliError(`无法启动 uv：${error.message}`)))
      child.on('close', code => {
        if (settled) return
        const out = Buffer.concat(stdout).toString('utf8').trim()
        const err = cleanCliOutput(Buffer.concat(stderr).toString('utf8'))
        if (code !== 0) {
          finish(new CliError(err || out || `项目脚本退出，代码 ${code}`))
          return
        }
        if (out === '') {
          finish(new CliError(err || '项目脚本没有返回结果'))
          return
        }
        try {
          finish(null, JSON.parse(out))
        } catch {
          finish(new CliError(`项目脚本返回了无法解析的内容：${out.slice(0, 300)}`))
        }
      })
      if (child.stdin !== null) child.stdin.end(input)
    }))
  }

  const callCli = (endpoint, body, timeoutMs) => spawnUv(
    ['run', '--script', scriptPath, 'call', endpoint, '--body', '-'],
    JSON.stringify(body),
    timeoutMs,
  )

  const runWhoami = () => spawnUv(
    ['run', '--script', scriptPath, 'whoami'],
    null,
    readTimeoutMs,
  )

  ctx.effect(() => () => {
    disposed = true
    for (const child of children) {
      try { child.kill() } catch { /* already exited */ }
    }
    children.clear()
  }, 'general-project: project CLI subprocesses')

  ctx.effect(
    () => ctx.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      handler: async (req, res) => {
        if (!isTrustedApiRequest(req)) {
          writeJson(res, 403, { ok: false, error: { code: 'forbidden', message: 'forbidden' } })
          return
        }
        if (req.method !== 'POST') {
          writeJson(res, 405, { ok: false, error: { code: 'method-error', message: 'method not allowed' } })
          return
        }
        const pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname
        const method = pathname.startsWith(`${API_PREFIX}/`) ? pathname.slice(API_PREFIX.length + 1) : ''
        try {
          const payload = await readJsonBody(req)
          if (method === 'status') {
            try {
              const identity = await runWhoami()
              writeOk(res, { authenticated: true, identity, setup })
            } catch (error) {
              if (error instanceof CliError && /尚未登录|登录已失效|重新登录|请先.*login/.test(error.message)) {
                writeOk(res, { authenticated: false, reason: error.message, setup })
                return
              }
              throw error
            }
            return
          }
          if (method === 'confirm/wait') {
            await waitForConfirmation(req, res)
            return
          }
          if (method === 'confirm/reply') {
            writeOk(res, answerConfirmation(payload))
            return
          }
          if (method === 'read' || method === 'write') {
            const allowed = method === 'read' ? READ_ENDPOINTS : WRITE_ENDPOINTS
            const endpoint = requireEndpoint(payload, allowed, method)
            const body = requireProjectBody(payload)
            const timeout = method === 'write'
              ? writeTimeoutMs
              : endpoint === 'attachment/read' ? attachmentTimeoutMs : readTimeoutMs
            writeOk(res, await callCli(endpoint, body, timeout))
            return
          }
          throw new ApiError('not-found', 'unknown general-project API method', 404)
        } catch (error) {
          writeError(res, error)
        }
      },
    }),
    'general-project: /dsh-gp/api routes',
  )
}
