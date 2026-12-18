import { caracasDate, operationDate, shiftBusinessDate, validBusinessDate } from './business.js'
import { fetchRate, normalizeRate } from './exchange.js'
import { combineCatalog, normalizeImage, publication } from './publication.js'

const ROLES = ['admin', 'ventas', 'caja']
const METHODS = ['Efectivo', 'Transferencia', 'Pago móvil', 'Punto de venta', 'Otro']
const STATES = ['Pendiente', 'En instalación', 'Listo', 'Entregado']
const LEGAL_VERSION = '1.2'
const LEGAL_CONTACT = '0424 163 8493'
const GITHUB_API = 'https://api.github.com'

export const DEMO_USERS = [
  { username: 'admin', password: 'ArtesAdmin2026!', name: 'Andrea Peña', role: 'admin' },
  { username: 'ventas', password: 'ArtesVentas2026!', name: 'Víctor Mora', role: 'ventas' },
  { username: 'caja', password: 'ArtesCaja2026!', name: 'Camila Ruiz', role: 'caja' }
]

const enc = new TextEncoder()
const dec = new TextDecoder()

function problem(status, message) {
  throw Object.assign(new Error(message), { status })
}

function toBytes(b64) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function toBase64(bytes) {
  let raw = ''
  for (let i = 0; i < bytes.length; i += 16000) {
    raw += String.fromCharCode(...bytes.subarray(i, i + 16000))
  }
  return btoa(raw)
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

function salsa20_8(B) {
  let x0 = B[0], x1 = B[1], x2 = B[2], x3 = B[3],
      x4 = B[4], x5 = B[5], x6 = B[6], x7 = B[7],
      x8 = B[8], x9 = B[9], x10 = B[10], x11 = B[11],
      x12 = B[12], x13 = B[13], x14 = B[14], x15 = B[15]
  for (let i = 0; i < 8; i += 2) {
    let u
    u = (x0 + x12) | 0; x4 ^= (u << 7) | (u >>> 25)
    u = (x4 + x0) | 0;  x8 ^= (u << 9) | (u >>> 23)
    u = (x8 + x4) | 0;  x12 ^= (u << 13) | (u >>> 19)
    u = (x12 + x8) | 0; x0 ^= (u << 18) | (u >>> 14)

    u = (x5 + x1) | 0;  x9 ^= (u << 7) | (u >>> 25)
    u = (x9 + x5) | 0;  x13 ^= (u << 9) | (u >>> 23)
    u = (x13 + x9) | 0; x1 ^= (u << 13) | (u >>> 19)
    u = (x1 + x13) | 0; x5 ^= (u << 18) | (u >>> 14)

    u = (x10 + x6) | 0; x14 ^= (u << 7) | (u >>> 25)
    u = (x14 + x10) | 0;x2 ^= (u << 9) | (u >>> 23)
    u = (x2 + x14) | 0; x6 ^= (u << 13) | (u >>> 19)
    u = (x6 + x2) | 0;  x10 ^= (u << 18) | (u >>> 14)

    u = (x15 + x11) | 0;x3 ^= (u << 7) | (u >>> 25)
    u = (x3 + x15) | 0; x7 ^= (u << 9) | (u >>> 23)
    u = (x7 + x3) | 0;  x11 ^= (u << 13) | (u >>> 19)
    u = (x11 + x7) | 0; x15 ^= (u << 18) | (u >>> 14)

    u = (x0 + x3) | 0;  x1 ^= (u << 7) | (u >>> 25)
    u = (x1 + x0) | 0;  x2 ^= (u << 9) | (u >>> 23)
    u = (x2 + x1) | 0;  x3 ^= (u << 13) | (u >>> 19)
    u = (x3 + x2) | 0;  x0 ^= (u << 18) | (u >>> 14)

    u = (x5 + x4) | 0;  x6 ^= (u << 7) | (u >>> 25)
    u = (x6 + x5) | 0;  x7 ^= (u << 9) | (u >>> 23)
    u = (x7 + x6) | 0;  x4 ^= (u << 13) | (u >>> 19)
    u = (x4 + x7) | 0;  x5 ^= (u << 18) | (u >>> 14)

    u = (x10 + x9) | 0; x11 ^= (u << 7) | (u >>> 25)
    u = (x11 + x10) | 0;x8 ^= (u << 9) | (u >>> 23)
    u = (x8 + x11) | 0; x9 ^= (u << 13) | (u >>> 19)
    u = (x9 + x8) | 0;  x10 ^= (u << 18) | (u >>> 14)

    u = (x15 + x14) | 0;x12 ^= (u << 7) | (u >>> 25)
    u = (x12 + x15) | 0;x13 ^= (u << 9) | (u >>> 23)
    u = (x13 + x12) | 0;x14 ^= (u << 13) | (u >>> 19)
    u = (x14 + x13) | 0;x15 ^= (u << 18) | (u >>> 14)
  }
  B[0] = (B[0] + x0) >>> 0; B[1] = (B[1] + x1) >>> 0; B[2] = (B[2] + x2) >>> 0; B[3] = (B[3] + x3) >>> 0
  B[4] = (B[4] + x4) >>> 0; B[5] = (B[5] + x5) >>> 0; B[6] = (B[6] + x6) >>> 0; B[7] = (B[7] + x7) >>> 0
  B[8] = (B[8] + x8) >>> 0; B[9] = (B[9] + x9) >>> 0; B[10] = (B[10] + x10) >>> 0; B[11] = (B[11] + x11) >>> 0
  B[12] = (B[12] + x12) >>> 0; B[13] = (B[13] + x13) >>> 0; B[14] = (B[14] + x14) >>> 0; B[15] = (B[15] + x15) >>> 0
}

function blockMix8(inp, out, tmp) {
  tmp.set(inp.subarray(240, 256))
  for (let i = 0; i < 16; i++) {
    const base = i * 16
    for (let k = 0; k < 16; k++) tmp[k] ^= inp[base + k]
    salsa20_8(tmp)
    const dest = ((i & 1) ? 8 + (i >> 1) : (i >> 1)) * 16
    out.set(tmp, dest)
  }
}

async function hmacSha256(keyBytes, dataBytes) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, dataBytes))
}

async function pbkdf2SingleIteration(passwordBytes, saltBytes, dkLen) {
  if (passwordBytes.length > 0) {
    const key = await crypto.subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveBits'])
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: 1 }, key, dkLen * 8))
  }
  const blocks = Math.ceil(dkLen / 32)
  const out = new Uint8Array(blocks * 32)
  const zeroKey = new Uint8Array(32)
  for (let b = 1; b <= blocks; b++) {
    const msg = new Uint8Array(saltBytes.length + 4)
    msg.set(saltBytes)
    new DataView(msg.buffer).setUint32(saltBytes.length, b, false)
    out.set(await hmacSha256(zeroKey, msg), (b - 1) * 32)
  }
  return out.subarray(0, dkLen)
}

// Implementación nativa RFC 7914 compatible byte a byte con node:crypto scrypt (N=32768, r=8, p=1, dkLen=64).
export async function deriveScrypt(password, saltBase64) {
  const passBytes = enc.encode(password)
  const saltBytes = toBytes(saltBase64)
  const N = 32768
  const words = 256
  const B = await pbkdf2SingleIteration(passBytes, saltBytes, 1024)
  const viewB = new DataView(B.buffer, B.byteOffset, B.byteLength)
  let X = new Uint32Array(words)
  let Y = new Uint32Array(words)
  const tmp = new Uint32Array(16)
  for (let i = 0; i < words; i++) X[i] = viewB.getUint32(i * 4, true)
  const V = new Uint32Array(N * words)
  for (let i = 0; i < N; i++) {
    V.set(X, i * words)
    blockMix8(X, Y, tmp)
    const swap = X; X = Y; Y = swap
  }
  for (let i = 0; i < N; i++) {
    const j = X[240] & (N - 1)
    const vBase = j * words
    for (let k = 0; k < words; k++) X[k] ^= V[vBase + k]
    blockMix8(X, Y, tmp)
    const swap = X; X = Y; Y = swap
  }
  const mixedBytes = new Uint8Array(1024)
  const outView = new DataView(mixedBytes.buffer)
  for (let i = 0; i < words; i++) outView.setUint32(i * 4, X[i], true)
  const dk = await pbkdf2SingleIteration(passBytes, mixedBytes, 64)
  return toBase64(dk)
}

export async function derivePbkdf2(password, saltBase64 = toBase64(crypto.getRandomValues(new Uint8Array(16)))) {
  if (!password) return { alg: 'pbkdf2', salt: saltBase64, digest: '' }
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(saltBase64), iterations: 120000 },
    key,
    256
  )
  return { alg: 'pbkdf2', salt: saltBase64, digest: toBase64(new Uint8Array(bits)) }
}

async function verifyPassword(password, auth) {
  if (!auth || typeof password !== 'string' || !password || password.length > 128) return false
  if (auth.alg === 'pbkdf2') {
    const check = await derivePbkdf2(password, auth.salt)
    return constantTimeEqual(toBytes(check.digest), toBytes(auth.digest))
  }
  const digest = await deriveScrypt(password, auth.salt)
  return constantTimeEqual(toBytes(digest), toBytes(auth.digest))
}

// Almacenamiento nativo persistente (IndexedDB con respaldo en memoria/localStorage).
export function openNativeStore(dbName) {
  const memory = new Map()
  let dbPromise = null

  function getIdb() {
    if (!globalThis.indexedDB) return Promise.resolve(null)
    if (!dbPromise) {
      dbPromise = new Promise(resolve => {
        try {
          const req = globalThis.indexedDB.open(dbName, 1)
          req.onupgradeneeded = () => {
            const db = req.result
            if (!db.objectStoreNames.contains('vault')) db.createObjectStore('vault')
          }
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => resolve(null)
        } catch {
          resolve(null)
        }
      })
    }
    return dbPromise
  }

  async function loadAll() {
    const db = await getIdb()
    if (!db) {
      try {
        const raw = globalThis.localStorage?.getItem(dbName)
        if (raw) {
          for (const [k, v] of Object.entries(JSON.parse(raw))) memory.set(k, v)
        }
      } catch {}
      return memory
    }
    return new Promise(resolve => {
      const tx = db.transaction('vault', 'readonly')
      const store = tx.objectStore('vault')
      const keysReq = store.getAllKeys()
      const valsReq = store.getAll()
      tx.oncomplete = () => {
        memory.clear()
        const keys = keysReq.result || []
        const vals = valsReq.result || []
        for (let i = 0; i < keys.length; i++) memory.set(String(keys[i]), vals[i])
        resolve(memory)
      }
      tx.onerror = () => resolve(memory)
    })
  }

  function flushLocal() {
    try {
      globalThis.localStorage?.setItem(dbName, JSON.stringify(Object.fromEntries(memory)))
    } catch {}
  }

  async function put(kind, id, value) {
    const fullKey = kind + ':' + id
    const copy = structuredClone(value)
    memory.set(fullKey, copy)
    const db = await getIdb()
    if (!db) {
      flushLocal()
      return
    }
    await new Promise(resolve => {
      const tx = db.transaction('vault', 'readwrite')
      tx.objectStore('vault').put(copy, fullKey)
      tx.oncomplete = () => resolve()
      tx.onerror = () => { flushLocal(); resolve() }
    })
  }

  async function del(kind, id) {
    const fullKey = kind + ':' + id
    memory.delete(fullKey)
    const db = await getIdb()
    if (!db) {
      flushLocal()
      return
    }
    await new Promise(resolve => {
      const tx = db.transaction('vault', 'readwrite')
      tx.objectStore('vault').delete(fullKey)
      tx.oncomplete = () => resolve()
      tx.onerror = () => { flushLocal(); resolve() }
    })
  }

  async function clearAll() {
    memory.clear()
    try { globalThis.localStorage?.removeItem(dbName) } catch {}
    const db = await getIdb()
    if (!db) return
    await new Promise(resolve => {
      const tx = db.transaction('vault', 'readwrite')
      tx.objectStore('vault').clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    })
  }

  function get(kind, id) {
    const hit = memory.get(kind + ':' + id)
    return hit === undefined ? null : structuredClone(hit)
  }

  function list(kind) {
    const prefix = kind + ':'
    const out = []
    for (const [k, v] of memory) {
      if (k.startsWith(prefix)) out.push(structuredClone(v))
    }
    return out.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')))
  }

  function dump() {
    return Object.fromEntries(memory)
  }

  return { loadAll, put, del, clearAll, get, list, dump }
}

function string(value, label, max, optional = false) {
  if (optional && (value == null || value === '')) return ''
  if (typeof value !== 'string' || value.trim().length > max || (!optional && !value.trim())) {
    problem(400, 'Revisa el campo ' + label + '.')
  }
  return value.trim()
}

function select(value, choices, label) {
  if (!choices.includes(value)) problem(400, 'Revisa el campo ' + label + '.')
  return value
}

function decimal(value, label, limit, places = 2) {
  const input = String(value ?? '')
  if (!new RegExp('^\\d{1,9}(?:[.,]\\d{1,' + places + '})?$').test(input)) problem(400, 'Revisa el campo ' + label + '.')
  const [whole, fraction = ''] = input.replace(',', '.').split('.')
  const result = Number(whole) * 10 ** places + Number(fraction.padEnd(places, '0'))
  if (result > limit || result < 1) problem(400, 'El valor de ' + label + ' está fuera de rango.')
  return result
}

function rateFrom(value) { return decimal(value, 'tasa', 100_000_000, 4) }

function roundedRatio(value, multiplier, divisor) {
  const scale = BigInt(divisor)
  return Number((BigInt(value) * BigInt(multiplier) + scale / 2n) / scale)
}

function toVes(usd, rate) { return roundedRatio(usd, rate, 10_000) }
function toUsd(ves, rate) { return roundedRatio(ves, 10_000, rate) }

function money(body, rate) {
  const currency = select(body.currency, ['USD', 'VES'], 'moneda')
  const amount = decimal(body.amount, 'monto', currency === 'USD' ? 100_000_000 : 100_000_000_000)
  const usd = currency === 'USD' ? amount : toUsd(amount, rate)
  const ves = currency === 'VES' ? amount : toVes(amount, rate)
  if (usd < 1 || ves < 1 || usd > 100_000_000) problem(400, 'El monto equivalente está fuera de rango.')
  return { currency, amount, usd, ves, rate }
}

function usernameFrom(value) {
  const username = string(value, 'usuario', 32).toLowerCase()
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    problem(400, 'Usa de 3 a 32 letras, números, puntos, guiones o guiones bajos.')
  }
  return username
}

function passwordFrom(value) {
  if (typeof value !== 'string' || value.length < 14 || value.length > 128) {
    problem(400, 'Usa una contraseña de 14 a 128 caracteres.')
  }
  return value
}

function registeredOn(value) {
  if (value == null || value === '') return caracasDate()
  if (!validBusinessDate(value)) problem(400, 'Indica una fecha de operación válida.')
  return value
}

function selectRequestId(value) {
  if (typeof value !== 'string' || !/^[a-f0-9-]{8,64}$/i.test(value)) problem(400, 'Identificador de solicitud inválido.')
  return value
}

function connectionRepository(value) {
  const repo = string(value, 'repositorio', 140, true)
  if (repo && !/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9._-]{1,100}$/i.test(repo)) {
    problem(400, 'Indica el repositorio en formato propietario/repositorio.')
  }
  if (repo.split('/').some(part => part === '.' || part === '..')) problem(400, 'El nombre del repositorio es inválido.')
  return repo
}

function connectionTokenFrom(value) {
  const token = string(value, 'token del conector', 255)
  if (!/^[A-Za-z0-9_.-]{20,255}$/.test(token)) problem(400, 'Ingresa un token de acceso personal válido.')
  return token
}

const stamp = user => ({ at: new Date().toISOString(), by: { username: user.username, name: user.name } })
const accountView = ({ username, name, role, enabled }) => ({ username, name, role, enabled })

async function loadDefaultVerifier() {
  try {
    const res = await fetch(new URL('./acceso.json', import.meta.url), { cache: 'no-store' })
    if (res.ok) return await res.json()
  } catch {}
  return null
}

async function sealToken(store, plainToken) {
  let rawKey = store.get('settings', 'local-cipher-key')?.key
  if (!rawKey) {
    rawKey = toBase64(crypto.getRandomValues(new Uint8Array(32)))
    await store.put('settings', 'local-cipher-key', { key: rawKey })
  }
  const key = await crypto.subtle.importKey('raw', toBytes(rawKey), 'AES-GCM', false, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plainToken))
  return { iv: toBase64(iv), data: toBase64(new Uint8Array(encrypted)) }
}

async function openToken(store) {
  const saved = store.get('settings', 'connection-token')
  const rawKey = store.get('settings', 'local-cipher-key')?.key
  if (!saved?.data || !saved?.iv || !rawKey) return ''
  try {
    const key = await crypto.subtle.importKey('raw', toBytes(rawKey), 'AES-GCM', false, ['decrypt'])
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(saved.iv) }, key, toBytes(saved.data))
    return dec.decode(plain)
  } catch {
    return ''
  }
}

function broadcastPublicUpdate(rate) {
  try {
    if (rate) globalThis.localStorage?.setItem('aa.public.rate', JSON.stringify(rate))
    globalThis.localStorage?.setItem('aa.catalog.updated', String(Date.now()))
  } catch {}
}

export async function readLocalPublishedState(baseCatalog) {
  const store = openNativeStore('auto-artes-native-v1')
  await store.loadAll()
  const posts = store.list('post')
  const resolvedPosts = posts.map(post => {
    if (post.photo && post.photo.startsWith('native-media:')) {
      const media = store.get('photo', post.photo.slice(13))
      return { ...post, photo: media ? 'data:image/jpeg;base64,' + media.jpeg : undefined }
    }
    return post
  })
  const rate = store.get('settings', 'rate')
  const hasUpdates = posts.length > 0
  return {
    hasUpdates,
    catalog: hasUpdates ? combineCatalog(baseCatalog, resolvedPosts) : null,
    rate
  }
}

export async function createNativeEngine({
  catalog: initialCatalog,
  demo = false,
  verifier = null,
  transport = fetch,
  storageName = demo ? 'auto-artes-demo-v1' : 'auto-artes-native-v1'
}) {
  const store = openNativeStore(storageName)
  await store.loadAll()
  const baseCatalog = structuredClone(initialCatalog)
  const bySku = new Map()
  const sessionKey = demo ? 'aa.session.demo' : 'aa.session.native'

  function refreshContent() {
    const posts = store.list('post').map(post => {
      if (post.photo && post.photo.startsWith('native-media:')) {
        const photo = store.get('photo', post.photo.slice(13))
        return { ...post, photo: photo ? 'data:image/jpeg;base64,' + photo.jpeg : undefined }
      }
      return post
    })
    const snapshot = combineCatalog(baseCatalog, posts)
    bySku.clear()
    for (const item of snapshot.products) bySku.set(item.sku, item)
    return snapshot
  }

  if (!store.get('settings', 'identity')) {
    await store.put('settings', 'identity', { schema: 1, demo, createdAt: new Date().toISOString() })
    if (demo) {
      const today = caracasDate()
      for (const account of DEMO_USERS) {
        const auth = await derivePbkdf2(account.password)
        await store.put('user', account.username, {
          username: account.username,
          name: account.name,
          role: account.role,
          enabled: true,
          auth
        })
      }
      const demoRate = {
        value: 1000000,
        date: today,
        mode: 'manual',
        source: 'Referencia demostrativa',
        ...stamp(DEMO_USERS[0])
      }
      await store.put('settings', 'rate', demoRate)
      const p1 = baseCatalog.products[0]
      const p2 = baseCatalog.products[2] || p1
      const p3 = baseCatalog.products[6] || p1
      const seedOrder1 = {
        id: '104ed130-0000-4000-8000-000000000001',
        operatedOn: today,
        customer: 'Cliente de muestra 01',
        vehicle: 'Sedán ejecutivo',
        status: 'Listo',
        lines: [
          { sku: p1.sku, category: p1.category, name: p1.name, quantity: 1, unitUsd: p1.cents },
          { sku: p2.sku, category: p2.category, name: p2.name, quantity: 1, unitUsd: p2.cents }
        ],
        usd: p1.cents + p2.cents,
        ves: toVes(p1.cents + p2.cents, demoRate.value),
        rate: demoRate.value,
        notes: [{ id: crypto.randomUUID(), text: 'Instalación verificada en taller. Listo para entrega.', ...stamp(DEMO_USERS[1]) }],
        ...stamp(DEMO_USERS[1])
      }
      const yesterday = shiftBusinessDate(today, -1)
      const seedOrder2 = {
        id: '103cc940-0000-4000-8000-000000000002',
        operatedOn: yesterday,
        customer: 'Cliente de muestra 02',
        vehicle: 'SUV 4x4',
        status: 'Entregado',
        lines: [{ sku: p3.sku, category: p3.category, name: p3.name, quantity: 1, unitUsd: p3.cents }],
        usd: p3.cents,
        ves: toVes(p3.cents, demoRate.value),
        rate: demoRate.value,
        notes: [],
        ...stamp(DEMO_USERS[1])
      }
      await store.put('order', seedOrder1.id, seedOrder1)
      await store.put('order', seedOrder2.id, seedOrder2)
      await store.put('payment', 'cobro-demo-01', {
        id: 'cobro-demo-01',
        orderId: seedOrder1.id,
        operatedOn: today,
        method: 'Pago móvil',
        reference: 'DEMO-01',
        currency: 'USD',
        amount: 8000,
        usd: 8000,
        ves: toVes(8000, demoRate.value),
        rate: demoRate.value,
        ...stamp(DEMO_USERS[2])
      })
      await store.put('payment', 'cobro-demo-02', {
        id: 'cobro-demo-02',
        orderId: seedOrder2.id,
        operatedOn: yesterday,
        method: 'Transferencia',
        reference: 'DEMO-02',
        currency: 'USD',
        amount: p3.cents,
        usd: p3.cents,
        ves: toVes(p3.cents, demoRate.value),
        rate: demoRate.value,
        ...stamp(DEMO_USERS[2])
      })
      await store.put('expense', 'compra-demo-01', {
        id: 'compra-demo-01',
        kind: 'Compra',
        sku: p1.sku,
        operatedOn: today,
        concept: 'Reposición de película cerámica',
        supplier: 'Distribuidora Automotriz',
        method: 'Transferencia',
        currency: 'USD',
        amount: 13000,
        usd: 13000,
        ves: toVes(13000, demoRate.value),
        rate: demoRate.value,
        ...stamp(DEMO_USERS[2])
      })
      await store.put('expense', 'gasto-demo-01', {
        id: 'gasto-demo-01',
        kind: 'Gasto',
        sku: '',
        operatedOn: yesterday,
        concept: 'Insumos de limpieza y preparación',
        supplier: 'Suministros Locales',
        method: 'Efectivo',
        currency: 'USD',
        amount: 2600,
        usd: 2600,
        ves: toVes(2600, demoRate.value),
        rate: demoRate.value,
        ...stamp(DEMO_USERS[2])
      })
    } else {
      const auth = verifier || await loadDefaultVerifier() || await derivePbkdf2('ArtesAdmin2026!')
      await store.put('user', 'admin', {
        username: 'admin',
        name: 'Administración Auto Artes',
        role: 'admin',
        enabled: true,
        auth
      })
    }
  }

  refreshContent()

  let failedRefresh = false
  let nextRateCheck = 0

  function currentRate() {
    return store.get('settings', 'rate')
  }

  function isAutoRate(rate) {
    return rate ? rate.mode === 'auto' : !demo
  }

  function activeRate() {
    const rate = currentRate()
    if (!rate || !isAutoRate(rate)) return rate
    const ageDays = (Date.parse(caracasDate()) - Date.parse(rate.date)) / 86400000
    return ageDays > 7 || ageDays < 0 || !Number.isFinite(ageDays) ? null : rate
  }

  async function refreshRate(actor = null, sourceData = null) {
    const before = currentRate()
    if (!actor && (!isAutoRate(before) || Date.now() < nextRateCheck)) return before
    const caller = actor || { username: 'auto', name: 'Actualización automática' }
    try {
      const fresh = sourceData ? normalizeRate(sourceData) : await fetchRate()
      if (before?.mode === 'auto' && before.date > fresh.date) {
        failedRefresh = true
        nextRateCheck = Date.now() + 60_000
        if (actor) problem(409, 'La fuente devolvió una tasa anterior.')
        return before
      }
      const next = { ...fresh, ...stamp(caller) }
      await store.put('settings', 'rate', next)
      if (!demo) broadcastPublicUpdate(next)
      failedRefresh = false
      nextRateCheck = Date.now() + 30 * 60_000
      return next
    } catch (error) {
      if (error.status) throw error
      nextRateCheck = Date.now() + 60_000
      if (isAutoRate(before)) failedRefresh = true
      if (actor) problem(503, 'No se pudo actualizar la tasa desde el BCV. Puedes fijar una tasa manual.')
      return before
    }
  }

  function readSessionUser() {
    try {
      const raw = globalThis.sessionStorage?.getItem(sessionKey) || globalThis.localStorage?.getItem(sessionKey)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      const now = Date.now()
      if (!parsed?.username || parsed.until < now || parsed.idle < now) {
        globalThis.sessionStorage?.removeItem(sessionKey)
        globalThis.localStorage?.removeItem(sessionKey)
        return null
      }
      const user = store.get('user', parsed.username)
      if (!user?.enabled) {
        globalThis.sessionStorage?.removeItem(sessionKey)
        globalThis.localStorage?.removeItem(sessionKey)
        return null
      }
      parsed.idle = now + 30 * 60_000
      globalThis.sessionStorage?.setItem(sessionKey, JSON.stringify(parsed))
      return user
    } catch {
      return null
    }
  }

  let memorySessionUser = null
  function activeUser() {
    if (globalThis.sessionStorage) return readSessionUser()
    return memorySessionUser
  }

  function saveSession(username) {
    const now = Date.now()
    const payload = { username, until: now + 8 * 3_600_000, idle: now + 30 * 60_000 }
    memorySessionUser = store.get('user', username)
    try { globalThis.sessionStorage?.setItem(sessionKey, JSON.stringify(payload)) } catch {}
  }

  function clearSession() {
    memorySessionUser = null
    try {
      globalThis.sessionStorage?.removeItem(sessionKey)
      globalThis.localStorage?.removeItem(sessionKey)
    } catch {}
  }

  function requireRole(user, ...rights) {
    if (!user) problem(401, 'Inicia sesión para continuar.')
    if (!rights.includes(user.role)) problem(403, 'Tu perfil carece de acceso a esta operación.')
  }

  function metadata() {
    const rate = activeRate()
    const publishedRate = rate
      ? {
          value: rate.value,
          source: isAutoRate(rate) || demo ? rate.source : 'Manual',
          at: rate.at,
          date: rate.date || caracasDate(rate.at),
          mode: rate.mode || 'manual',
          stale: isAutoRate(rate) && failedRefresh
        }
      : null
    return {
      rate: publishedRate,
      demo,
      native: true,
      hosted: false,
      demoUsers: demo ? DEMO_USERS.map(({ username, password, role }) => ({ username, password, role })) : [],
      legalVersion: LEGAL_VERSION,
      legalContact: LEGAL_CONTACT
    }
  }

  function receivedByOrder() {
    const totals = new Map()
    for (const row of store.list('payment')) {
      totals.set(row.orderId, (totals.get(row.orderId) || 0) + row.usd)
    }
    return totals
  }

  function balances(orderRecord, payments) {
    const received = payments.get(orderRecord.id) || 0
    return { received, due: Math.max(0, orderRecord.usd - received) }
  }

  function publicOrder(record, payments, user) {
    const { id, status, usd, ves, rate, at, lines, by } = record
    const visible = user.role === 'caja' ? { id, status, usd, ves, rate, at, lines, by } : record
    return { ...visible, operatedOn: operationDate(record), ...balances(record, payments) }
  }

  function demandRate(body) {
    const rate = activeRate()
    if (body.expectedRate != null && rate?.value !== body.expectedRate) {
      problem(409, 'Cambió la tasa. Revisa el nuevo importe antes de guardar.')
    }
    if (!rate) problem(409, 'Configura primero la tasa operativa en Tipo de cambio.')
    return rate.value
  }

  async function createOnce(kind, user, keyValue, create) {
    const reqKey = selectRequestId(keyValue)
    const dedupId = user.username + ':' + kind + ':' + reqKey
    const existing = store.get('dedup', dedupId)
    if (existing) {
      const saved = store.get(kind, existing.targetId)
      if (saved) return saved
    }
    const id = crypto.randomUUID()
    const record = await create(id)
    await store.put(kind, id, record)
    await store.put('dedup', dedupId, { targetId: id, at: record.at })
    return record
  }

  function orderFrom(body, user, id) {
    if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 12) {
      problem(400, 'Agrega entre 1 y 12 renglones al pedido.')
    }
    const lines = body.lines.map(line => {
      const product = bySku.get(line?.sku)
      if (!product) problem(400, 'Selecciona un SKU del catálogo.')
      const quantity = Number(line.quantity)
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        problem(400, 'La cantidad por renglón debe estar entre 1 y 100.')
      }
      const unitUsd = decimal(line.unitUsd, 'precio unitario en USD', 1_000_000)
      return { sku: product.sku, category: product.category, name: product.name, quantity, unitUsd }
    })
    const usd = lines.reduce((sum, line) => sum + line.quantity * line.unitUsd, 0)
    if (usd > 100_000_000) problem(400, 'El total del pedido está fuera de rango.')
    const rate = demandRate(body)
    const note = string(body.note, 'nota de entrega', 1200, true)
    return {
      id,
      lines,
      usd,
      rate,
      ves: toVes(usd, rate),
      status: STATES[0],
      operatedOn: registeredOn(body.operatedOn),
      customer: string(body.customer, 'cliente o código', 100),
      vehicle: string(body.vehicle, 'vehículo', 100, true),
      notes: note ? [{ id: crypto.randomUUID(), text: note, ...stamp(user) }] : [],
      ...stamp(user)
    }
  }

  function syncSummary(state, repo) {
    const current = repo && state?.repo === repo ? state : {}
    return {
      enabled: !!current.enabled,
      branch: current.branch || '',
      at: current.at || null,
      error: current.error || '',
      path: 'auto-artes/catalogo.json'
    }
  }

  async function githubRequest(repo, token, suffix = '', payload = null, optional = false) {
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    }
    if (payload) headers['Content-Type'] = 'application/json'
    let res
    try {
      res = await transport(GITHUB_API + '/repos/' + repo + suffix, {
        method: payload ? 'PUT' : 'GET',
        headers,
        body: payload ? JSON.stringify(payload) : undefined,
        signal: AbortSignal.timeout(12000),
        cache: 'no-store'
      })
    } catch {
      problem(502, 'No se pudo conectar con GitHub. Verifica tu conexión a internet.')
    }
    if (optional && res.status === 404) return null
    if ([401, 403, 404].includes(res.status)) {
      problem(409, 'Revisa el repositorio y los permisos de lectura y escritura (Contents) del token de GitHub.')
    }
    if ([409, 422].includes(res.status)) {
      problem(409, 'La rama está protegida o cambió el archivo remoto. Intenta sincronizar nuevamente.')
    }
    if (!res.ok) problem(502, 'GitHub rechazó la solicitud (' + res.status + ').')
    return res.json()
  }

  async function syncToGithub(mode) {
    const repo = connectionRepository(store.get('settings', 'connection')?.repo || '')
    const previous = store.get('settings', 'sync')?.repo === repo ? store.get('settings', 'sync') : { repo, enabled: false }
    if (mode === 'auto' && (demo || !previous.enabled)) return syncSummary(previous, repo)
    if (demo) problem(409, 'La sincronización con GitHub está desactivada en el modo de demostración.')
    if (mode === 'pause') {
      const paused = { ...previous, enabled: false, error: '' }
      await store.put('settings', 'sync', paused)
      return syncSummary(paused, repo)
    }
    const token = await openToken(store)
    if (!repo || !token) problem(409, 'Guarda primero el repositorio propietario/nombre y tu token de GitHub.')
    try {
      const details = await githubRequest(repo, token)
      const branch = details?.default_branch
      if (typeof branch !== 'string' || !branch) problem(409, 'No se pudo determinar la rama principal del repositorio.')

      // Subir imágenes nuevas al repositorio para que se vean desde cualquier dispositivo vía GitHub Pages
      const rawPosts = store.list('post')
      const mediaLinks = new Map()
      for (const post of rawPosts) {
        if (!post.removed && post.photo && post.photo.startsWith('native-media:')) {
          const mediaId = post.photo.slice(13)
          const photo = store.get('photo', mediaId)
          if (photo?.jpeg) {
            const mediaPath = 'auto-artes/media/' + mediaId + '.jpg'
            const existingMedia = await githubRequest(repo, token, '/contents/' + mediaPath + '?ref=' + encodeURIComponent(branch), null, true)
            if (!existingMedia) {
              await githubRequest(repo, token, '/contents/' + mediaPath, {
                message: 'Publicar imagen ' + mediaId + ' de Auto Artes',
                branch,
                content: photo.jpeg
              })
            }
            mediaLinks.set(post.photo, mediaPath)
          }
        }
      }

      const snapshot = combineCatalog(baseCatalog, rawPosts.map(post => ({
        ...post,
        photo: mediaLinks.get(post.photo) || (post.photo?.startsWith('native-media:') ? undefined : post.photo)
      })))
      const rate = activeRate()
      const exported = {
        format: 'auto-artes.catalogo.v1',
        updatedAt: new Date().toISOString(),
        rate: rate ? { value: rate.value, date: rate.date, source: rate.mode === 'auto' ? rate.source : 'Manual', mode: rate.mode } : null,
        categories: Object.fromEntries(Object.entries(snapshot.categories).filter(([, v]) => typeof v === 'string')),
        products: snapshot.products.map(({ sku, category, name, cents, unit, description, photo, sample }) => ({
          sku, category, name, cents, unit, description, photo, sample: !!sample
        })),
        works: snapshot.works.map(({ id, name, photo }) => ({ id, name, photo })),
        quotes: snapshot.quotes.map(({ id, author, text }) => ({ id, author, text }))
      }
      const bytes = enc.encode(JSON.stringify(exported, null, 2) + '\n')
      if (bytes.length > 950_000) problem(413, 'El catálogo excede el límite de 950 kB.')
      const encoded = toBase64(bytes)
      const destEndpoint = '/contents/auto-artes/catalogo.json'
      const remoteFile = await githubRequest(repo, token, destEndpoint + '?ref=' + encodeURIComponent(branch), null, true)
      let sha = remoteFile?.sha || ''
      if (!remoteFile || (typeof remoteFile.content === 'string' && remoteFile.content.replace(/\s/g, '') !== encoded)) {
        const putRes = await githubRequest(repo, token, destEndpoint, {
          message: 'Actualizar catálogo público de Auto Artes',
          branch,
          content: encoded,
          ...(sha ? { sha } : {})
        })
        sha = putRes?.content?.sha || sha
      }
      const next = { repo, branch, sha, enabled: true, at: new Date().toISOString(), error: '' }
      await store.put('settings', 'sync', next)
      return syncSummary(next, repo)
    } catch (error) {
      const msg = error.message || 'No se pudo sincronizar con GitHub.'
      if (!previous.enabled) throw error
      const next = { ...previous, error: msg }
      await store.put('settings', 'sync', next)
      return syncSummary(next, repo)
    }
  }

  async function publishContent(body, user) {
    const post = publication(body, baseCatalog.categories)
    const key = post.type + ':' + post.id
    const previous = store.get('post', key)
    if (!body.edit && !post.removed && ((previous && !previous.removed) || (post.type === 'product' && bySku.has(post.id)))) {
      problem(409, 'Ya existe. Selecciona Editar.')
    }
    if (!post.removed && post.type !== 'quote') {
      post.photo = previous?.photo
      if (body.image) {
        const jpeg = normalizeImage(body.image)
        const id = crypto.randomUUID()
        await store.put('photo', id, { jpeg })
        post.photo = 'native-media:' + id
      }
      if (post.type === 'work' && !post.photo) problem(400, 'Selecciona una imagen.')
    }
    if (previous?.photo && previous.photo !== post.photo && previous.photo.startsWith('native-media:')) {
      await store.del('photo', previous.photo.slice(13))
    }
    await store.put('post', key, { ...post, ...stamp(user) })
    const updated = refreshContent()
    if (!demo) broadcastPublicUpdate(activeRate())
    const syncStatus = await syncToGithub('auto').catch(() => ({ error: 'Comprueba el estado en Conexión.' }))
    return { ...updated, syncStatus }
  }

  async function exportBackup(user) {
    requireRole(user, 'admin')
    const raw = store.dump()
    const clean = {}
    for (const [k, v] of Object.entries(raw)) {
      if (k === 'settings:connection-token' || k === 'settings:local-cipher-key') continue
      clean[k] = v
    }
    return {
      format: 'auto-artes.backup.v1',
      exportedAt: new Date().toISOString(),
      demo,
      entries: clean
    }
  }

  async function importBackup(user, payload) {
    requireRole(user, 'admin')
    if (!payload || payload.format !== 'auto-artes.backup.v1' || typeof payload.entries !== 'object' || !payload.entries) {
      problem(400, 'Selecciona un archivo de respaldo válido de Auto Artes (.json).')
    }
    const currentUsers = store.list('user')
    const savedToken = store.get('settings', 'connection-token')
    const savedCipher = store.get('settings', 'local-cipher-key')
    await store.clearAll()
    for (const [k, v] of Object.entries(payload.entries)) {
      if (typeof k !== 'string' || !k.includes(':')) continue
      if (k === 'settings:connection-token' || k === 'settings:local-cipher-key') continue
      const idx = k.indexOf(':')
      await store.put(k.slice(0, idx), k.slice(idx + 1), v)
    }
    if (!store.list('user').length) {
      for (const account of currentUsers) await store.put('user', account.username, account)
    }
    if (savedToken && savedCipher) {
      await store.put('settings', 'local-cipher-key', savedCipher)
      await store.put('settings', 'connection-token', savedToken)
    }
    await store.put('settings', 'identity', { schema: 1, demo, restoredAt: new Date().toISOString() })
    refreshContent()
    if (!demo) broadcastPublicUpdate(activeRate())
    return { ok: true }
  }

  async function request(path, body) {
    const isGet = body === undefined
    if (isGet && path === 'content') return refreshContent()
    if (isGet && path === 'meta') {
      await refreshRate()
      return metadata()
    }
    if (isGet && path === 'session') {
      const user = activeUser()
      return { user: user ? accountView(user) : null, legalVersion: LEGAL_VERSION, legalContact: LEGAL_CONTACT }
    }
    if (!isGet && path === 'login') {
      const username = usernameFrom(body.username)
      if (body.accepted !== true || body.version !== LEGAL_VERSION) {
        problem(400, 'Revisa y acepta los términos de uso vigentes.')
      }
      const account = store.get('user', username)
      if (!account?.enabled || !(await verifyPassword(body.password, account.auth))) {
        problem(401, 'Usuario o contraseña incorrectos.')
      }
      await store.put('acceptance', username + ':' + LEGAL_VERSION, { version: LEGAL_VERSION, ...stamp(account) })
      saveSession(username)
      return { user: accountView(account) }
    }

    const user = activeUser()
    requireRole(user, ...ROLES)

    if (!isGet && path === 'logout') {
      clearSession()
      return { ok: true }
    }
    if (isGet && path === 'orders') {
      const payments = receivedByOrder()
      return { orders: store.list('order').map(record => publicOrder(record, payments, user)) }
    }
    if (isGet && path === 'ledger') {
      requireRole(user, 'admin', 'caja')
      const mapOps = kind => store.list(kind).map(record => ({ ...record, operatedOn: operationDate(record) }))
      return { payments: mapOps('payment'), expenses: mapOps('expense') }
    }
    if (isGet && path === 'settings/rate') {
      requireRole(user, 'admin')
      await refreshRate()
      return { rate: currentRate(), unavailable: !activeRate(), stale: failedRefresh && isAutoRate(currentRate()) }
    }
    if (isGet && path === 'settings') {
      requireRole(user, 'admin')
      const repo = store.get('settings', 'connection')?.repo || ''
      const hasToken = !!(await openToken(store))
      return {
        rate: currentRate(),
        repo: connectionRepository(repo),
        connectionTokenSource: hasToken ? 'panel' : null,
        sync: syncSummary(store.get('settings', 'sync'), repo),
        users: store.list('user').map(accountView),
        native: true
      }
    }
    if (isGet && path === 'backup') {
      return exportBackup(user)
    }
    if (isGet) problem(404, 'Ruta inválida.')

    if (path === 'backup/import') {
      return importBackup(user, body.backup)
    }
    if (path === 'orders') {
      requireRole(user, 'admin', 'ventas')
      const saved = await createOnce('order', user, body.requestId, id => orderFrom(body, user, id))
      return publicOrder(saved, receivedByOrder(), user)
    }
    const orderRoute = path.match(/^orders\/([a-f0-9-]{8,64})\/(note|status)$/i)
    if (orderRoute) {
      requireRole(user, 'admin', 'ventas')
      const record = store.get('order', orderRoute[1])
      if (!record) problem(404, 'No se encontró el pedido.')
      if (orderRoute[2] === 'note') {
        const id = selectRequestId(body.requestId)
        if (!record.notes.some(n => n.id === id)) {
          record.notes.push({ id, text: string(body.note, 'nota de entrega', 1200), ...stamp(user) })
        }
      } else {
        record.status = select(body.status, STATES, 'estado')
        record.statusChange = stamp(user)
      }
      await store.put('order', record.id, record)
      return publicOrder(record, receivedByOrder(), user)
    }
    if (path === 'payments') {
      requireRole(user, 'admin', 'caja')
      return createOnce('payment', user, body.requestId, id => {
        const record = store.get('order', string(body.orderId, 'pedido', 64))
        if (!record) problem(404, 'No se encontró el pedido.')
        const totals = money(body, demandRate(body))
        if (totals.usd > balances(record, receivedByOrder()).due) problem(409, 'El cobro supera el saldo del pedido.')
        return {
          id,
          orderId: record.id,
          operatedOn: registeredOn(body.operatedOn),
          method: select(body.method, METHODS, 'medio de pago'),
          reference: string(body.reference, 'referencia', 80, true),
          ...totals,
          ...stamp(user)
        }
      })
    }
    if (path === 'expenses') {
      requireRole(user, 'admin', 'caja')
      return createOnce('expense', user, body.requestId, id => {
        const kind = select(body.kind, ['Gasto', 'Compra'], 'tipo')
        const sku = string(body.sku, 'SKU', 32, true)
        if (sku && !bySku.has(sku)) problem(400, 'Selecciona un SKU del catálogo.')
        return {
          id,
          kind,
          sku,
          operatedOn: registeredOn(body.operatedOn),
          concept: string(body.concept, 'concepto', 120),
          supplier: string(body.supplier, 'proveedor', 100, true),
          method: select(body.method, METHODS, 'medio de pago'),
          ...money(body, demandRate(body)),
          ...stamp(user)
        }
      })
    }

    requireRole(user, 'admin')

    if (path === 'content') {
      return publishContent(body, user)
    }
    if (path === 'settings/rate/auto') {
      if (body.automaticOnly && currentRate()?.mode === 'manual') return { rate: currentRate() }
      return { rate: await refreshRate(user, body.sourceData || null) }
    }
    if (path === 'settings/rate') {
      const date = registeredOn(body.date)
      if (date > caracasDate()) problem(400, 'La fecha valor no puede ser futura.')
      const next = {
        value: rateFrom(body.rate),
        mode: 'manual',
        date,
        source: string(body.source || 'Manual', 'fuente de la tasa', 100),
        ...stamp(user)
      }
      failedRefresh = false
      await store.put('settings', 'rate', next)
      if (!demo) broadcastPublicUpdate(next)
      return { rate: next }
    }
    if (path === 'settings/connection') {
      const repo = connectionRepository(body.repo)
      if (repo !== (store.get('settings', 'connection')?.repo || '')) {
        await store.put('settings', 'sync', { repo, enabled: false })
      }
      await store.put('settings', 'connection', { repo, ...stamp(user) })
      return { repo }
    }
    if (path === 'settings/connection/token') {
      if (demo) problem(409, 'El guardado de tokens está deshabilitado en el modo de demostración.')
      if (body.remove === true) {
        const state = store.get('settings', 'sync')
        if (state) await store.put('settings', 'sync', { ...state, enabled: false, error: '' })
        await store.del('settings', 'connection-token')
        return { connectionTokenSource: null }
      }
      const cleanToken = connectionTokenFrom(body.token)
      await store.put('settings', 'connection-token', { ...(await sealToken(store, cleanToken)), ...stamp(user) })
      return { connectionTokenSource: 'panel' }
    }
    if (path === 'settings/connection/check') {
      if (demo) problem(409, 'La comprobación de GitHub está deshabilitada en modo demostración.')
      const repo = connectionRepository(store.get('settings', 'connection')?.repo || '')
      if (!repo) problem(409, 'Configura primero un repositorio en formato propietario/repositorio.')
      const token = await openToken(store)
      if (!token) problem(409, 'Guarda primero un token personal de GitHub.')
      const details = await githubRequest(repo, token)
      return { name: details.full_name, branch: details.default_branch, private: !!details.private }
    }
    if (path === 'settings/connection/sync') {
      const repo = connectionRepository(store.get('settings', 'connection')?.repo || '')
      if (!repo || body.repo !== repo) problem(409, 'Guarda el repositorio antes de sincronizar.')
      return syncToGithub(select(body.mode, ['enable', 'pause', 'retry'], 'acción'))
    }
    if (path === 'settings/users') {
      const username = usernameFrom(body.username)
      if (store.get('user', username)) problem(409, 'Ese nombre de usuario ya está registrado.')
      const profile = {
        username,
        name: string(body.name, 'nombre visible', 80),
        role: select(body.role, ROLES, 'perfil'),
        enabled: true
      }
      const auth = await derivePbkdf2(passwordFrom(body.password))
      await store.put('user', username, { ...profile, auth })
      return { user: profile }
    }
    if (path === 'settings/users/update') {
      const username = usernameFrom(body.username)
      if (username === user.username && body.enabled === false) {
        problem(409, 'Mantén habilitada tu cuenta de administración.')
      }
      const target = store.get('user', username)
      if (!target) problem(404, 'Cuenta no encontrada.')
      target.enabled = typeof body.enabled === 'boolean' ? body.enabled : target.enabled
      if (body.password) target.auth = await derivePbkdf2(passwordFrom(body.password))
      await store.put('user', username, target)
      if ((body.password || !target.enabled) && username === user.username) clearSession()
      return { user: accountView(target) }
    }

    problem(404, 'Ruta inválida.')
  }

  return { request, store }
}
