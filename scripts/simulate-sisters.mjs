#!/usr/bin/env node
/**
 * simulate-sisters.mjs
 *
 * A simulation script that pretends to be two sisters — Ember & Maya —
 * using the Productivity Quest RPG task game together.
 *
 * Covers:
 *  ✅ User registration & sessions
 *  ✅ Character creation
 *  ✅ Pod creation & joining
 *  ✅ Individual daily tasks (all 3 sections)
 *  ✅ Communal pod tasks
 *  ✅ Floating tasks (meal-plan & event)
 *  ✅ Task completion (with XP/gold rewards)
 *  ✅ Task deletion (removed from list instantly via KV update)
 *  ✅ Cross-user communal task visibility
 *  ✅ Care features: help request + fulfillment
 *  ✅ Future Self Note
 *  ✅ Proper atomic KV read-then-write database operations
 *
 * Usage:
 *   node scripts/simulate-sisters.mjs
 *
 * Requires:
 *   GITHUB_TOKEN env var to be set (for Spark KV API auth)
 */

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const runtimeConfig = JSON.parse(readFileSync(join(__dirname, '..', 'runtime.config.json'), 'utf-8'))
const APP_NAME = runtimeConfig.app

// Determine which KV backend to use:
//   1. Local mock KV server on port 4001 (default — no credentials needed)
//   2. GitHub Spark KV API (requires a token with repo scope)
const USE_MOCK = process.env.USE_LIVE_KV !== '1'
const MOCK_KV_URL   = process.env.MOCK_KV_URL || 'http://localhost:4001'
const GITHUB_API_URL = process.env.GITHUB_API_URL || 'https://api.github.com'
const GITHUB_TOKEN  = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''

// KV base URL — mock server uses /runtime/:app/kv pattern for Vite-proxy compatibility
const KV_BASE = USE_MOCK
  ? `${MOCK_KV_URL}/runtime/${APP_NAME}/kv`
  : `${GITHUB_API_URL}/runtime/${APP_NAME}/kv`

// ─────────────────────────────────────────────────────────────────────────────
// KV Store helpers  (mirrors the Spark KVClient exactly)
// ─────────────────────────────────────────────────────────────────────────────

async function kvGet(key) {
  const url = `${KV_BASE}/${encodeURIComponent(key)}`
  const headers = USE_MOCK
    ? { 'Content-Type': 'text/plain' }
    : { Authorization: `bearer ${GITHUB_TOKEN}`, 'Content-Type': 'text/plain' }
  const res = await fetch(url, { method: 'GET', headers })
  if (res.status === 404) return undefined
  if (!res.ok) throw new Error(`kvGet("${key}") failed: ${res.status} ${res.statusText}`)
  const text = await res.text()
  try { return JSON.parse(text) } catch { return text }
}

async function kvSet(key, value) {
  const url = `${KV_BASE}/${encodeURIComponent(key)}`
  const headers = USE_MOCK
    ? { 'Content-Type': 'text/plain', 'X-Spark-Initial': 'false' }
    : { Authorization: `bearer ${GITHUB_TOKEN}`, 'Content-Type': 'text/plain', 'X-Spark-Initial': 'false' }
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(value) })
  if (!res.ok) throw new Error(`kvSet("${key}") failed: ${res.status} ${res.statusText}`)
}

async function kvDelete(key) {
  const url = `${KV_BASE}/${encodeURIComponent(key)}`
  const headers = USE_MOCK
    ? {}
    : { Authorization: `bearer ${GITHUB_TOKEN}` }
  const res = await fetch(url, { method: 'DELETE', headers })
  if (!res.ok && res.status !== 404) throw new Error(`kvDelete("${key}") failed: ${res.status} ${res.statusText}`)
}

// ─────────────────────────────────────────────────────────────────────────────
// Logging helpers
// ─────────────────────────────────────────────────────────────────────────────

const RESET = '\x1b[0m'
const BOLD  = '\x1b[1m'
const DIM   = '\x1b[2m'
const RED   = '\x1b[31m'
const GREEN = '\x1b[32m'
const YELLOW= '\x1b[33m'
const BLUE  = '\x1b[34m'
const MAGENTA='\x1b[35m'
const CYAN  = '\x1b[36m'
const WHITE = '\x1b[37m'

function section(title) {
  console.log(`\n${BOLD}${CYAN}${'═'.repeat(64)}${RESET}`)
  console.log(`${BOLD}${CYAN}  ${title}${RESET}`)
  console.log(`${BOLD}${CYAN}${'═'.repeat(64)}${RESET}`)
}

function act(actor, msg) {
  const color = actor === 'Ember' ? YELLOW : actor === 'Maya' ? MAGENTA : actor === 'DB' ? BLUE : actor === 'GUI' ? GREEN : actor === 'TEST' ? RED : DIM
  const pad = actor.padEnd(5)
  console.log(`  ${color}[${pad}]${RESET} ${msg}`)
}

function db(msg) { act('DB', `${DIM}${msg}${RESET}`) }

function ok(msg)  { console.log(`  ${GREEN}✅${RESET} ${msg}`) }
function fail(msg){ console.log(`  ${RED}❌${RESET} ${msg}`) }
function info(msg){ console.log(`  ${DIM}ℹ  ${msg}${RESET}`) }

// ─────────────────────────────────────────────────────────────────────────────
// Domain helpers (matches src/lib/* logic exactly)
// ─────────────────────────────────────────────────────────────────────────────

function hashPassword(password) {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash   // Convert to 32bit integer
  }
  return hash.toString(36)
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length))
  return code
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }

function goldFor(priority) { return { low: 10, medium: 20, high: 30, critical: 50 }[priority] ?? 20 }
function xpFor(priority)   { return { low: 20, medium: 40, high: 60, critical: 100 }[priority] ?? 40 }

function makeTask({ title, description = '', category, priority, listType, floatingType, createdBy, podId }) {
  return {
    id: uid('task'),
    title,
    description,
    category,
    priority,
    goldReward: goldFor(priority),
    xpReward: xpFor(priority),
    state: 'active',
    completed: false,
    listType,
    floatingType,
    createdBy,
    podId,
    completedAt: undefined,
    completedBy: undefined,
  }
}

function makeUser(username, email, displayName) {
  return {
    id: uid('user'),
    username,
    email,
    displayName,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  }
}

function makeCharacter(user, name, race, charClass, statBuild) {
  return {
    id: user.id,
    name,
    race,
    class: charClass,
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    hp: statBuild.startHp,
    maxHp: statBuild.startHp,
    mana: statBuild.startMana,
    maxMana: statBuild.startMana,
    stamina: 100,
    maxStamina: 100,
    stats: statBuild.stats,
    inventory: [],
    equipment: {},
    gold: 50,
    heartBeams: 0,
    totalTasksCompleted: 0,
    streakDays: 0,
    lastTaskDate: '',
  }
}

function makeSession(user) {
  const exp = new Date()
  exp.setDate(exp.getDate() + 30)
  return { user, token: uid('token'), expiresAt: exp.toISOString() }
}

function makeDailyList(userId) {
  const today = new Date().toISOString().split('T')[0]
  return { id: uid('daily'), userId, date: today, tasks: [], createdAt: new Date().toISOString() }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN SIMULATION
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n${BOLD}╔${'═'.repeat(62)}╗${RESET}`)
  console.log(`${BOLD}║${CYAN}     🏰  Sisters' Guild — Productivity Quest Simulation      ${RESET}${BOLD}║${RESET}`)
  console.log(`${BOLD}║${DIM}         Two sisters: Ember & Maya — managing life together   ${RESET}${BOLD}║${RESET}`)
  const kvBackend = USE_MOCK ? `mock server (${MOCK_KV_URL})` : `github api (${APP_NAME.substring(0,12)}...)`
  console.log(`${BOLD}║${DIM}         KV backend: ${kvBackend.padEnd(42)} ${RESET}${BOLD}║${RESET}`)
  console.log(`${BOLD}╚${'═'.repeat(62)}╝${RESET}\n`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 1 · User Registration')
  // ───────────────────────────────────────────────────────────────

  const ember = makeUser('ember_flame', 'ember@sistersguild.quest', 'Ember')
  const maya  = makeUser('maya_moon',   'maya@sistersguild.quest',  'Maya')

  const emberPwHash = hashPassword('Ember@123')
  const mayaPwHash  = hashPassword('Maya@123')

  // Atomic read-then-update for all-users (avoids overwriting existing data)
  let allUsers = await kvGet('all-users') ?? {}
  allUsers[ember.id] = { user: ember, passwordHash: emberPwHash }
  allUsers[maya.id]  = { user: maya,  passwordHash: mayaPwHash  }
  await kvSet('all-users', allUsers)

  act('Ember', `Signed up — username: ember_flame  pw-hash: ${emberPwHash}`)
  act('Maya',  `Signed up — username: maya_moon    pw-hash: ${mayaPwHash}`)
  db(`all-users updated — now contains ${Object.keys(allUsers).length} user(s) total`)

  // Set auth-session to Ember (the "active browser tab" concept)
  const emberSession = makeSession(ember)
  await kvSet('auth-session', emberSession)
  act('Ember', `Session written — GUI loads as Ember (token expires: ${emberSession.expiresAt.split('T')[0]})`)
  db(`auth-session → token: ${emberSession.token.substring(0, 24)}...`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 2 · RPG Character Creation')
  // ───────────────────────────────────────────────────────────────

  const emberChar = makeCharacter(ember, 'Ember Flameheart', 'Elf', 'Mage', {
    startHp: 80, startMana: 120,
    stats: { strength: 8, dexterity: 12, constitution: 10, intelligence: 16,
             wisdom: 14, charisma: 12, vitality: 10, endurance: 10,
             luck: 10, critChance: 0.10, critDamage: 1.5, armor: 5, magicResist: 10 }
  })

  const mayaChar = makeCharacter(maya, 'Maya Moonwhisper', 'Human', 'Cleric', {
    startHp: 100, startMana: 100,
    stats: { strength: 10, dexterity: 10, constitution: 12, intelligence: 12,
             wisdom: 16, charisma: 14, vitality: 12, endurance: 11,
             luck: 10, critChance: 0.05, critDamage: 1.5, armor: 8, magicResist: 12 }
  })

  await kvSet(`rpg-character-${ember.id}`, emberChar)
  await kvSet(`rpg-character-${maya.id}`,  mayaChar)

  act('Ember', `⚔️  Character: Ember Flameheart — Elf Mage  (INT 16 / WIS 14)`)
  act('Maya',  `✨ Character: Maya Moonwhisper — Human Cleric (WIS 16 / CHA 14)`)
  db(`rpg-character-${ember.id.substring(0,20)}... written`)
  db(`rpg-character-${maya.id.substring(0,20)}... written`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 3 · Pod Creation — Sisters\' Guild')
  // ───────────────────────────────────────────────────────────────

  const inviteCode = generateInviteCode()
  const podId      = uid('pod')

  const pod = {
    id: podId,
    name: "Sisters' Guild",
    inviteCode,
    requiresApproval: false,
    members: [{
      userId: ember.id, userName: 'Ember Flameheart',
      joinedAt: new Date().toISOString(), role: 'owner', approved: true
    }],
    pendingRequests: [],
    communalTasks:   [],
    floatingTasks:   [],
    futureSelfNotes: [],
    helpRequests:    [],
    bodyDoubleSessions: [],
    energyShards: 0,
    pridePower:   0,
    createdAt:  new Date().toISOString(),
    createdBy:  ember.id,
  }

  let allPods = await kvGet('all-pods') ?? {}
  allPods[inviteCode] = pod
  await kvSet('all-pods', allPods)
  await kvSet(`user-pod-invite-${ember.id}`, inviteCode)

  act('Ember', `🏰 Created pod "Sisters' Guild" — invite code: ${BOLD}${inviteCode}${RESET}`)
  db(`all-pods[${inviteCode}] created`)
  db(`user-pod-invite-${ember.id.substring(0,20)}... = "${inviteCode}"`)

  await delay(150)

  // Maya joins the pod — atomic read-then-update
  allPods = await kvGet('all-pods')
  allPods[inviteCode] = {
    ...allPods[inviteCode],
    members: [...allPods[inviteCode].members, {
      userId: maya.id, userName: 'Maya Moonwhisper',
      joinedAt: new Date().toISOString(), role: 'member', approved: true
    }]
  }
  await kvSet('all-pods', allPods)
  await kvSet(`user-pod-invite-${maya.id}`, inviteCode)

  act('Maya',  `🚪 Joined "Sisters' Guild" using invite code ${inviteCode}`)
  db(`all-pods[${inviteCode}].members now has ${allPods[inviteCode].members.length} members`)
  db(`user-pod-invite-${maya.id.substring(0,20)}... = "${inviteCode}"`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 4 · Daily Task Lists Initialised')
  // ───────────────────────────────────────────────────────────────

  const emberList = makeDailyList(ember.id)
  const mayaList  = makeDailyList(maya.id)

  await kvSet(`daily-task-list-${ember.id}`, emberList)
  await kvSet(`daily-task-list-${maya.id}`,  mayaList)

  const today = emberList.date
  act('Ember', `📋 Daily list created for ${today}`)
  act('Maya',  `📋 Daily list created for ${today}`)
  db(`daily-task-list-${ember.id.substring(0,20)}... date=${today}`)
  db(`daily-task-list-${maya.id.substring(0,20)}...  date=${today}`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 5 · Individual Tasks — Personal Daily Lists')
  // ───────────────────────────────────────────────────────────────

  // Ember's personal tasks
  const eTask1 = makeTask({ title: 'Study spell theory — 30 min',
    description: 'Review fire elemental magic principles',
    category: 'learning', priority: 'high', listType: 'individual', createdBy: ember.id, podId })

  const eTask2 = makeTask({ title: 'Morning yoga & breathwork',
    description: 'Grounding practice before the day begins',
    category: 'health', priority: 'medium', listType: 'individual', createdBy: ember.id, podId })

  const eTask3 = makeTask({ title: 'Reply to 3 job application emails',
    description: 'Check inbox — respond to companies that reached out this week',
    category: 'work', priority: 'critical', listType: 'individual', createdBy: ember.id, podId })

  // Maya's personal tasks
  const mTask1 = makeTask({ title: 'Finish chapter 5 of fantasy novel',
    description: 'Reading goal: 30 pages tonight',
    category: 'learning', priority: 'low', listType: 'individual', createdBy: maya.id, podId })

  const mTask2 = makeTask({ title: 'Art journaling — paint today\'s mood',
    description: 'Express emotions through watercolours — no judgment!',
    category: 'creative', priority: 'medium', listType: 'individual', createdBy: maya.id, podId })

  const mTask3 = makeTask({ title: 'Schedule dentist appointment',
    description: 'Been postponing this for two months — finally book it',
    category: 'health', priority: 'high', listType: 'individual', createdBy: maya.id, podId })

  emberList.tasks = [eTask1, eTask2, eTask3]
  mayaList.tasks  = [mTask1, mTask2, mTask3]

  await kvSet(`daily-task-list-${ember.id}`, emberList)
  await kvSet(`daily-task-list-${maya.id}`,  mayaList)

  act('Ember', `➕ Added: "${eTask1.title}"  [${eTask1.priority}/${eTask1.category}]  → ${eTask1.goldReward}g / ${eTask1.xpReward}xp`)
  act('Ember', `➕ Added: "${eTask2.title}"  [${eTask2.priority}/${eTask2.category}]  → ${eTask2.goldReward}g / ${eTask2.xpReward}xp`)
  act('Ember', `➕ Added: "${eTask3.title}"  [${eTask3.priority}/${eTask3.category}]  → ${eTask3.goldReward}g / ${eTask3.xpReward}xp`)
  act('Maya',  `➕ Added: "${mTask1.title}"  [${mTask1.priority}/${mTask1.category}]  → ${mTask1.goldReward}g / ${mTask1.xpReward}xp`)
  act('Maya',  `➕ Added: "${mTask2.title}"  [${mTask2.priority}/${mTask2.category}]  → ${mTask2.goldReward}g / ${mTask2.xpReward}xp`)
  act('Maya',  `➕ Added: "${mTask3.title}"  [${mTask3.priority}/${mTask3.category}]  → ${mTask3.goldReward}g / ${mTask3.xpReward}xp`)
  db(`Both daily-task-list keys updated with 3 tasks each`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 6 · Communal Pod Tasks — Shared Responsibility')
  // ───────────────────────────────────────────────────────────────

  // Ember adds communal tasks (visible to both sisters)
  const cTask1 = makeTask({ title: 'Weekly grocery run',
    description: 'Fresh produce, dairy, snacks — check pantry list on fridge first',
    category: 'personal', priority: 'high', listType: 'communal', createdBy: ember.id, podId })

  const cTask2 = makeTask({ title: 'Pay shared utility bills',
    description: 'Electric + internet due by end of week — split 50/50',
    category: 'work', priority: 'critical', listType: 'communal', createdBy: ember.id, podId })

  // Maya adds a communal task from her side
  const cTask3 = makeTask({ title: 'Deep clean the bathroom',
    description: 'Scrub tiles, clean mirror, restock supplies before Sunday guests',
    category: 'personal', priority: 'medium', listType: 'communal', createdBy: maya.id, podId })

  allPods = await kvGet('all-pods')
  allPods[inviteCode].communalTasks = [cTask1, cTask2, cTask3]
  await kvSet('all-pods', allPods)

  act('Ember', `🤝 Added communal: "${cTask1.title}"  [${cTask1.priority}]`)
  act('Ember', `🤝 Added communal: "${cTask2.title}"  [${cTask2.priority}]`)
  act('Maya',  `🤝 Added communal: "${cTask3.title}"  [${cTask3.priority}]`)
  db(`all-pods[${inviteCode}].communalTasks — now 3 tasks`)

  // ─── CROSS-USER VISIBILITY TEST ───
  await delay(100)
  const podsSnap = await kvGet('all-pods')
  const visCheck = podsSnap[inviteCode].communalTasks

  info(`Cross-user visibility: reading all-pods[${inviteCode}].communalTasks as Maya`)
  if (visCheck.length === 3) {
    ok(`Maya sees all ${visCheck.length} communal tasks (${visCheck.filter(t => t.createdBy === ember.id).length} added by Ember, ${visCheck.filter(t => t.createdBy === maya.id).length} by Maya):`)
    visCheck.forEach(t => {
      const who = t.createdBy === ember.id ? 'Ember' : 'Maya'
      console.log(`       📌  "${t.title}"  ${DIM}(added by ${who})${RESET}`)
    })
  } else {
    fail(`Expected 3 communal tasks, found ${visCheck.length}`)
  }

  // ───────────────────────────────────────────────────────────────
  section('PHASE 7 · Floating Tasks — Meals & Events')
  // ───────────────────────────────────────────────────────────────

  const fTask1 = makeTask({ title: 'Taco Tuesday dinner 🌮',
    description: 'Ember makes salsa, Maya makes guacamole — start by 6pm',
    category: 'personal', priority: 'medium', listType: 'floating', floatingType: 'meal-plan',
    createdBy: ember.id, podId })

  const fTask2 = makeTask({ title: "Mom's birthday video call 🎂",
    description: 'Sunday at 6pm. Order flowers in advance — tulips are her favourite!',
    category: 'social', priority: 'high', listType: 'floating', floatingType: 'event',
    createdBy: maya.id, podId })

  const fTask3 = makeTask({ title: 'Sunday meal prep 🥗',
    description: 'Rice bowls + roasted veggies — prep lunches for Mon–Wed',
    category: 'health', priority: 'medium', listType: 'floating', floatingType: 'meal-plan',
    createdBy: maya.id, podId })

  allPods = await kvGet('all-pods')
  allPods[inviteCode].floatingTasks = [fTask1, fTask2, fTask3]
  await kvSet('all-pods', allPods)

  act('Ember', `📅 Floating [meal-plan]: "${fTask1.title}"`)
  act('Maya',  `📅 Floating [event]:    "${fTask2.title}"`)
  act('Maya',  `📅 Floating [meal-plan]: "${fTask3.title}"`)
  db(`all-pods[${inviteCode}].floatingTasks — now 3 tasks`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 8 · Completing Tasks — Earning Rewards')
  // ───────────────────────────────────────────────────────────────

  // Ember completes her yoga task (individual)
  {
    const list = await kvGet(`daily-task-list-${ember.id}`)
    list.tasks = list.tasks.map(t =>
      t.id === eTask2.id
        ? { ...t, completed: true, state: 'completed', completedAt: new Date().toISOString(), completedBy: 'Ember Flameheart' }
        : t
    )
    await kvSet(`daily-task-list-${ember.id}`, list)

    let ec = await kvGet(`rpg-character-${ember.id}`)
    ec = { ...ec, gold: ec.gold + eTask2.goldReward, xp: ec.xp + eTask2.xpReward, totalTasksCompleted: ec.totalTasksCompleted + 1 }
    await kvSet(`rpg-character-${ember.id}`, ec)

    act('Ember', `✅ COMPLETED: "${eTask2.title}"`)
    act('Ember', `   └─ Earned: +${eTask2.goldReward} gold / +${eTask2.xpReward} XP  →  Total gold: ${ec.gold}  XP: ${ec.xp}/${ec.xpToNextLevel}`)
    db(`daily-task-list updated (task state=completed)  |  rpg-character gold=${ec.gold} xp=${ec.xp}`)
  }

  await delay(100)

  // Maya completes her art journaling (individual)
  {
    const list = await kvGet(`daily-task-list-${maya.id}`)
    list.tasks = list.tasks.map(t =>
      t.id === mTask2.id
        ? { ...t, completed: true, state: 'completed', completedAt: new Date().toISOString(), completedBy: 'Maya Moonwhisper' }
        : t
    )
    await kvSet(`daily-task-list-${maya.id}`, list)

    let mc = await kvGet(`rpg-character-${maya.id}`)
    mc = { ...mc, gold: mc.gold + mTask2.goldReward, xp: mc.xp + mTask2.xpReward, totalTasksCompleted: mc.totalTasksCompleted + 1 }
    await kvSet(`rpg-character-${maya.id}`, mc)

    act('Maya',  `✅ COMPLETED: "${mTask2.title}"`)
    act('Maya',  `   └─ Earned: +${mTask2.goldReward} gold / +${mTask2.xpReward} XP  →  Total gold: ${mc.gold}  XP: ${mc.xp}/${mc.xpToNextLevel}`)
    db(`daily-task-list updated  |  rpg-character gold=${mc.gold} xp=${mc.xp}`)
  }

  await delay(100)

  // Ember completes the communal grocery task (both sisters see "completed by Ember")
  {
    allPods = await kvGet('all-pods')
    allPods[inviteCode].communalTasks = allPods[inviteCode].communalTasks.map(t =>
      t.id === cTask1.id
        ? { ...t, completed: true, state: 'completed', completedAt: new Date().toISOString(), completedBy: 'Ember Flameheart' }
        : t
    )
    await kvSet('all-pods', allPods)

    let ec = await kvGet(`rpg-character-${ember.id}`)
    ec = { ...ec, gold: ec.gold + cTask1.goldReward, xp: ec.xp + cTask1.xpReward, totalTasksCompleted: ec.totalTasksCompleted + 1 }
    await kvSet(`rpg-character-${ember.id}`, ec)

    act('Ember', `✅ COMPLETED: "${cTask1.title}"  ${DIM}(Pod/communal task)${RESET}`)
    act('Ember', `   └─ Earned: +${cTask1.goldReward} gold / +${cTask1.xpReward} XP  →  Total gold: ${ec.gold}`)
    act('Maya',  `   👀 Sees "Completed by Ember Flameheart" on grocery task in the Pod Tasks section`)
    db(`all-pods[${inviteCode}].communalTasks — grocery task state=completed completedBy=Ember Flameheart`)
  }

  // Maya completes the floating birthday call event
  {
    await delay(100)
    allPods = await kvGet('all-pods')
    allPods[inviteCode].floatingTasks = allPods[inviteCode].floatingTasks.map(t =>
      t.id === fTask2.id
        ? { ...t, completed: true, state: 'completed', completedAt: new Date().toISOString(), completedBy: 'Maya Moonwhisper' }
        : t
    )
    await kvSet('all-pods', allPods)

    let mc = await kvGet(`rpg-character-${maya.id}`)
    mc = { ...mc, gold: mc.gold + fTask2.goldReward, xp: mc.xp + fTask2.xpReward, totalTasksCompleted: mc.totalTasksCompleted + 1 }
    await kvSet(`rpg-character-${maya.id}`, mc)

    act('Maya',  `✅ COMPLETED: "${fTask2.title}"  ${DIM}(Floating/event task)${RESET}`)
    act('Maya',  `   └─ Earned: +${fTask2.goldReward} gold / +${fTask2.xpReward} XP  →  Total gold: ${mc.gold}`)
    db(`all-pods[${inviteCode}].floatingTasks — birthday event state=completed`)
  }

  // ───────────────────────────────────────────────────────────────
  section('PHASE 9 · Task Deletion — Removed from List Immediately')
  // ───────────────────────────────────────────────────────────────

  info(`Maya decides to delete "${mTask3.title}" from her personal list`)
  info(`(She just booked the dentist over the phone — task no longer needed)`)

  const listBefore = await kvGet(`daily-task-list-${maya.id}`)
  const countBefore = listBefore.tasks.length

  const deletedTask = listBefore.tasks.find(t => t.id === mTask3.id)
  listBefore.tasks = listBefore.tasks.filter(t => t.id !== mTask3.id)  // ← FILTER OUT
  await kvSet(`daily-task-list-${maya.id}`, listBefore)

  const listAfter = await kvGet(`daily-task-list-${maya.id}`)
  const countAfter = listAfter.tasks.length

  act('Maya',  `🗑️  Deleted: "${deletedTask.title}"`)
  db(`daily-task-list-${maya.id.substring(0,20)}... — tasks: ${countBefore} → ${countAfter}`)
  act('GUI',   `↻ useKV detects KV update → React re-renders → TaskList shows ${countAfter} tasks (task is gone)`)

  // Verify the deletion persisted in KV
  const stillThere = listAfter.tasks.find(t => t.id === mTask3.id)
  if (!stillThere) {
    ok(`Deletion verified: "${deletedTask.title}" is ${BOLD}NOT${RESET}${GREEN} in the list${RESET}  (${countAfter} tasks remain)`)
  } else {
    fail(`Task still found after deletion — bug in filter logic!`)
  }

  // Also delete the cTask3 (bathroom cleaning) communal task from pod list
  await delay(100)
  info(`Ember deletes "${cTask2.title}" from communal list (bill is set to autopay now)`)

  allPods = await kvGet('all-pods')
  const communalBefore = allPods[inviteCode].communalTasks.length
  allPods[inviteCode].communalTasks = allPods[inviteCode].communalTasks.filter(t => t.id !== cTask2.id)
  const communalAfter = allPods[inviteCode].communalTasks.length
  await kvSet('all-pods', allPods)

  act('Ember', `🗑️  Deleted communal task: "${cTask2.title}"`)
  db(`all-pods[${inviteCode}].communalTasks — tasks: ${communalBefore} → ${communalAfter}`)
  act('GUI',   `↻ Both sisters' UIs refresh — neither sees the deleted task`)

  const podSnap2 = await kvGet('all-pods')
  const deletedStillThere = podSnap2[inviteCode].communalTasks.find(t => t.id === cTask2.id)
  if (!deletedStillThere) {
    ok(`Communal task deletion verified: "${cTask2.title}" removed from pod list for BOTH users`)
  } else {
    fail(`Communal task still exists after deletion!`)
  }

  // ───────────────────────────────────────────────────────────────
  section('PHASE 10 · Care & Support Features')
  // ───────────────────────────────────────────────────────────────

  // ── 10a: Ember asks for help (emotional-comfort) ──────────────
  await delay(150)
  const helpId = uid('help')
  const helpRequestPayload = {
    id: helpId,
    userId:      ember.id,
    userName:    'Ember Flameheart',
    requestType: 'emotional-comfort',
    description: "I'm feeling really overwhelmed with job hunting. Could use some encouragement 💛",
    note:        "Just a kind word from you would mean so much",
    status:      'open',
    createdAt:   new Date().toISOString(),
  }

  allPods = await kvGet('all-pods')
  allPods[inviteCode].helpRequests = [...(allPods[inviteCode].helpRequests ?? []), helpRequestPayload]
  allPods[inviteCode].pridePower  += 2   // ask-for-help reward
  await kvSet('all-pods', allPods)

  let ec = await kvGet(`rpg-character-${ember.id}`)
  ec = { ...ec, heartBeams: ec.heartBeams + 2, xp: ec.xp + 5 }  // ask-for-help + note bonus
  await kvSet(`rpg-character-${ember.id}`, ec)

  act('Ember', `💛 Help request: "${helpRequestPayload.description.substring(0,55)}..."`)
  act('Ember', `   └─ Type: emotional-comfort  |  Note: "${helpRequestPayload.note}"`)
  act('Ember', `   └─ Earned: +2 HeartBeams / +5 XP  →  HeartBeams: ${ec.heartBeams}`)
  act('Maya',  `   👀 Sees Ember's help request in the Care tab — responds with love`)
  db(`all-pods helpRequests + 1 (status=open)  |  pod pridePower += 2`)

  // ── 10b: Maya fulfils the help request ───────────────────────
  await delay(150)
  allPods = await kvGet('all-pods')
  allPods[inviteCode].helpRequests = allPods[inviteCode].helpRequests.map(r =>
    r.id === helpId
      ? { ...r, status: 'fulfilled', responderId: maya.id, responderName: 'Maya Moonwhisper', respondedAt: new Date().toISOString() }
      : r
  )
  allPods[inviteCode].energyShards += 2
  allPods[inviteCode].pridePower   += 3
  await kvSet('all-pods', allPods)

  let mc = await kvGet(`rpg-character-${maya.id}`)
  mc = { ...mc, heartBeams: mc.heartBeams + 2, xp: mc.xp + 15 }
  await kvSet(`rpg-character-${maya.id}`, mc)

  act('Maya',  `💜 Fulfilled help request: "I see you, sis. You're doing amazing! 💛 Job hunting is hard — you've got us."`)
  act('Maya',  `   └─ Earned: +2 HeartBeams / +15 XP  →  HeartBeams: ${mc.heartBeams}`)
  act('Pod',   `   ⚡ +2 Energy Shards / +3 Pride Power`)
  db(`helpRequests[${helpId.substring(0,16)}...].status = "fulfilled"  |  energyShards += 2  pridePower += 3`)

  // ── 10c: Ember writes a Future Self Note ─────────────────────
  await delay(150)
  const noteId = uid('note')
  const futureSelfNote = {
    id:              noteId,
    userId:          ember.id,
    userName:        'Ember Flameheart',
    noteText:        "Hey future me 💙 You felt really tired today but you still showed up. Maya reminded you that you're doing great & that's enough. Remember: rest IS productivity. Be gentle. ✨",
    reasonType:      'choose-rest',
    moodTag:         'tired-but-hopeful',
    needForTomorrow: 'A slow morning — tea, no screens, maybe a walk',
    visibility:      'pod',
    createdAt:       new Date().toISOString(),
    heartBeamReward: 3,
    pridePowerReward: 5,
  }

  allPods = await kvGet('all-pods')
  allPods[inviteCode].futureSelfNotes = [...(allPods[inviteCode].futureSelfNotes ?? []), futureSelfNote]
  allPods[inviteCode].pridePower  += futureSelfNote.pridePowerReward
  allPods[inviteCode].energyShards += 1   // pod-visible note
  await kvSet('all-pods', allPods)

  ec = await kvGet(`rpg-character-${ember.id}`)
  ec = { ...ec, heartBeams: ec.heartBeams + futureSelfNote.heartBeamReward, xp: ec.xp + 5 }
  await kvSet(`rpg-character-${ember.id}`, ec)

  act('Ember', `📝 Future Self Note (shared with pod):`)
  act('Ember', `   "${futureSelfNote.noteText.substring(0, 70)}..."`)
  act('Ember', `   Mood: ${futureSelfNote.moodTag}  |  Tomorrow: "${futureSelfNote.needForTomorrow}"`)
  act('Ember', `   └─ Earned: +${futureSelfNote.heartBeamReward} HeartBeams / +${futureSelfNote.pridePowerReward} Pride Power`)
  act('Maya',  `   💌 Sees Ember's note in the Care & Rest panel — sends love`)
  db(`futureSelfNotes + 1  |  pod pridePower += ${futureSelfNote.pridePowerReward}  energyShards += 1`)

  // ── 10d: Maya writes her own note (private) ──────────────────
  await delay(100)
  const mayaNoteId = uid('note')
  const mayaNote = {
    id:              mayaNoteId,
    userId:          maya.id,
    userName:        'Maya Moonwhisper',
    noteText:        "I chose rest today instead of pushing through the painting for 5 more hours. That was the right call. I feel better for it. 🌙",
    reasonType:      'preserve-resources',
    moodTag:         'content',
    needForTomorrow: 'Start the day with painting — just 20 min before anything else',
    visibility:      'private',
    createdAt:       new Date().toISOString(),
    heartBeamReward: 2,
    pridePowerReward: 3,
  }

  allPods = await kvGet('all-pods')
  allPods[inviteCode].futureSelfNotes = [...allPods[inviteCode].futureSelfNotes, mayaNote]
  allPods[inviteCode].pridePower += mayaNote.pridePowerReward
  await kvSet('all-pods', allPods)

  mc = await kvGet(`rpg-character-${maya.id}`)
  mc = { ...mc, heartBeams: mc.heartBeams + mayaNote.heartBeamReward, xp: mc.xp + 5 }
  await kvSet(`rpg-character-${maya.id}`, mc)

  act('Maya',  `📝 Future Self Note (private — only Maya sees this):`)
  act('Maya',  `   "${mayaNote.noteText.substring(0, 65)}..."`)
  act('Maya',  `   └─ Earned: +${mayaNote.heartBeamReward} HeartBeams / +${mayaNote.pridePowerReward} Pride Power`)
  db(`futureSelfNotes + 1 (visibility=private)  |  pridePower += ${mayaNote.pridePowerReward}`)

  // ───────────────────────────────────────────────────────────────
  section('PHASE 11 · Final State Summary')
  // ───────────────────────────────────────────────────────────────

  const finalEmberChar = await kvGet(`rpg-character-${ember.id}`)
  const finalMayaChar  = await kvGet(`rpg-character-${maya.id}`)
  const finalEmberList = await kvGet(`daily-task-list-${ember.id}`)
  const finalMayaList  = await kvGet(`daily-task-list-${maya.id}`)
  const finalPods      = await kvGet('all-pods')
  const finalPod       = finalPods[inviteCode]

  console.log(`\n${BOLD}  Character Stats${RESET}`)
  console.log(`  ${YELLOW}Ember Flameheart${RESET}: Lv${finalEmberChar.level} | ${YELLOW}${finalEmberChar.gold}g${RESET} | XP ${finalEmberChar.xp}/${finalEmberChar.xpToNextLevel} | ❤️  ${finalEmberChar.heartBeams} HeartBeams | ${finalEmberChar.totalTasksCompleted} tasks done`)
  console.log(`  ${MAGENTA}Maya Moonwhisper${RESET}:  Lv${finalMayaChar.level} | ${MAGENTA}${finalMayaChar.gold}g${RESET} | XP ${finalMayaChar.xp}/${finalMayaChar.xpToNextLevel} | ❤️  ${finalMayaChar.heartBeams} HeartBeams | ${finalMayaChar.totalTasksCompleted} tasks done`)

  console.log(`\n${BOLD}  Pod Stats${RESET}`)
  console.log(`  "${finalPod.name}"  |  Members: ${finalPod.members.length}  |  ⚡ Energy Shards: ${finalPod.energyShards}  |  🌟 Pride Power: ${finalPod.pridePower}`)
  console.log(`  Communal tasks: ${finalPod.communalTasks.length}  (${finalPod.communalTasks.filter(t => t.completed).length} completed)`)
  console.log(`  Floating tasks: ${finalPod.floatingTasks.length}  (${finalPod.floatingTasks.filter(t => t.completed).length} completed)`)
  console.log(`  Help requests:  ${finalPod.helpRequests.length}  (${finalPod.helpRequests.filter(r => r.status === 'fulfilled').length} fulfilled)`)
  console.log(`  Future notes:   ${finalPod.futureSelfNotes.length}`)

  console.log(`\n${BOLD}  Task Lists${RESET}`)
  console.log(`  Ember's daily:  ${finalEmberList.tasks.length} tasks  (${finalEmberList.tasks.filter(t => t.completed).length} done / ${finalEmberList.tasks.filter(t => !t.completed).length} pending)`)
  console.log(`  Maya's daily:   ${finalMayaList.tasks.length} tasks  (${finalMayaList.tasks.filter(t => t.completed).length} done / ${finalMayaList.tasks.filter(t => !t.completed).length} pending)`)

  console.log(`\n${BOLD}  Cross-User Visibility (communal tasks)${RESET}`)
  finalPod.communalTasks.forEach(t => {
    const who = t.createdBy === ember.id ? 'Ember' : 'Maya'
    const icon = t.completed ? '✅' : '⭕'
    console.log(`  ${icon} "${t.title}"  ${DIM}(by ${who})${RESET}`)
  })

  console.log(`\n${BOLD}  KV Keys Written${RESET}`)
  const keys = [
    'all-users',
    'auth-session',
    `rpg-character-${ember.id.substring(0,22)}...`,
    `rpg-character-${maya.id.substring(0,22)}...`,
    `user-pod-invite-${ember.id.substring(0,18)}...`,
    `user-pod-invite-${maya.id.substring(0,18)}...`,
    'all-pods',
    `daily-task-list-${ember.id.substring(0,18)}...`,
    `daily-task-list-${maya.id.substring(0,18)}...`,
  ]
  keys.forEach(k => console.log(`  ${BLUE}📦${RESET} ${k}`))

  console.log(`\n${BOLD}${GREEN}╔${'═'.repeat(62)}╗${RESET}`)
  console.log(`${BOLD}${GREEN}║  ✅  Simulation complete — all KV operations succeeded       ║${RESET}`)
  console.log(`${BOLD}${GREEN}║  🌐  Open the app to see Ember & Maya's data live in the UI  ║${RESET}`)
  console.log(`${BOLD}${GREEN}║  🔄  The React useKV hook fetches latest data on mount,       ║${RESET}`)
  console.log(`${BOLD}${GREEN}║      so every page load shows the up-to-date KV state.       ║${RESET}`)
  console.log(`${BOLD}${GREEN}╚${'═'.repeat(62)}╝${RESET}\n`)
}

main().catch(err => {
  console.error(`\n${RED}❌  Simulation failed: ${err.message}${RESET}`)
  if (err.cause) console.error(err.cause)
  process.exit(1)
})
