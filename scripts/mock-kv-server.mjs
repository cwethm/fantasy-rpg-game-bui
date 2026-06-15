#!/usr/bin/env node
/**
 * mock-kv-server.mjs
 *
 * A lightweight in-memory KV store that exactly mirrors the Spark Runtime KV API.
 * Used so the simulation script and the Vite dev server can both work against a
 * local store — no GitHub credentials required.
 *
 * Handles both path patterns:
 *   GET/POST/DELETE /runtime/{app}/kv/{key}   ← Vite proxy rewrites to this
 *   GET/POST/DELETE /kv/{key}                 ← direct calls from simulation script
 *
 * Usage:
 *   node scripts/mock-kv-server.mjs [port]
 *   default port: 4001
 */

import { createServer } from 'http'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const PORT     = parseInt(process.argv[2] ?? '4001', 10)
const __dir    = dirname(fileURLToPath(import.meta.url))
const STORE_FILE = join(__dir, '.kv-store.json')

// ─── Persistence ────────────────────────────────────────────────────────────
function loadStore() {
  try {
    if (existsSync(STORE_FILE)) return JSON.parse(readFileSync(STORE_FILE, 'utf-8'))
  } catch {}
  return {}
}

function saveStore(store) {
  try { writeFileSync(STORE_FILE, JSON.stringify(store, null, 2)) } catch {}
}

const store = loadStore()

// ─── Key extraction ─────────────────────────────────────────────────────────
// Handles:  /runtime/{anything}/kv/{key}   and  /kv/{key}
function extractKey(url) {
  // Remove query string
  const path = url.split('?')[0]
  // /runtime/APP/kv/KEY  or  /runtime/APP/kv
  let m = path.match(/\/runtime\/[^/]+\/kv(?:\/(.+))?$/)
  if (m) return m[1] ? decodeURIComponent(m[1]) : null
  // /kv/KEY  or  /kv
  m = path.match(/\/kv(?:\/(.+))?$/)
  if (m) return m[1] ? decodeURIComponent(m[1]) : null
  return undefined   // not a KV path
}

function body(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', c => data += c)
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

// ─── HTTP server ─────────────────────────────────────────────────────────────
const server = createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Spark-Initial')

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  const key = extractKey(req.url)
  if (key === undefined) {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ message: 'Not a KV path' }))
    return
  }

  // GET /kv  — list all keys
  if (req.method === 'GET' && key === null) {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(Object.keys(store)))
    return
  }

  // GET /kv/{key}
  if (req.method === 'GET') {
    if (!(key in store)) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ message: 'Not found' }))
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end(JSON.stringify(store[key]))
    return
  }

  // POST /kv/{key}  — set value
  if (req.method === 'POST') {
    if (key === null) { res.writeHead(400); res.end('Key required'); return }
    const raw = await body(req)
    try {
      store[key] = JSON.parse(raw)
    } catch {
      store[key] = raw
    }
    saveStore(store)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  // DELETE /kv/{key}
  if (req.method === 'DELETE') {
    if (key === null) { res.writeHead(400); res.end('Key required'); return }
    delete store[key]
    saveStore(store)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  res.writeHead(405)
  res.end('Method not allowed')
})

server.listen(PORT, () => {
  console.log(`\n✅  Mock KV server running on http://localhost:${PORT}`)
  console.log(`    Handles: GET/POST/DELETE /runtime/:app/kv/:key  and  /kv/:key`)
  console.log(`    Persists to: ${STORE_FILE}`)
  console.log(`\n    To use with Vite, start it as:`)
  console.log(`    GITHUB_API_URL=http://localhost:${PORT} GITHUB_TOKEN=mock npm run dev\n`)
})

// ─── Graceful shutdown ────────────────────────────────────────────────────────
process.on('SIGINT', () => {
  saveStore(store)
  console.log('\n👋  Mock KV server stopped. Store saved.\n')
  process.exit(0)
})
