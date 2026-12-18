import test from 'node:test'
import assert from 'node:assert/strict'
import { scryptSync, randomBytes, randomUUID } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createNativeEngine, deriveScrypt } from '../native-engine.js'
import { caracasDate } from '../business.js'

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)))
const baseCatalog = JSON.parse(readFileSync(resolve(rootDir, 'catalog-data.json'), 'utf8'))

test('deriveScrypt nativo coincide byte a byte con node:crypto.scryptSync', async () => {
  for (const samplePass of ['ClaveDePruebaAutoArtes2026.', 'Otra-Contraseña-Con-Acentos-áéíóú!']) {
    const salt = randomBytes(16)
    const expected = scryptSync(samplePass, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('base64')
    const actual = await deriveScrypt(samplePass, salt.toString('base64'))
    assert.equal(actual, expected)
  }
})

test('motor 100% nativo procesa ventas, cobros, compras, gastos, publicaciones, respaldos y GitHub Sync sin servidor', async () => {
  const testPass = 'Clave-Nativa-Auto-Artes-2026.'
  const salt = randomBytes(16)
  const verifier = {
    salt: salt.toString('base64'),
    digest: scryptSync(testPass, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('base64')
  }

  const remoteFiles = new Map()
  const fakeGithub = async (url, options = {}) => {
    const u = String(url)
    if (u === 'https://api.github.com/repos/autoartes/portal') {
      return Response.json({ full_name: 'autoartes/portal', default_branch: 'main', private: false })
    }
    if (u.startsWith('https://api.github.com/repos/autoartes/portal/contents/')) {
      const pathPart = u.slice('https://api.github.com/repos/autoartes/portal/contents/'.length).split('?')[0]
      if (!options.method || options.method === 'GET') {
        const hit = remoteFiles.get(pathPart)
        return hit ? Response.json(hit) : Response.json({ message: 'Not Found' }, { status: 404 })
      }
      if (options.method === 'PUT') {
        const body = JSON.parse(options.body)
        const stored = { type: 'file', content: body.content, sha: randomBytes(20).toString('hex') }
        remoteFiles.set(pathPart, stored)
        return Response.json({ content: stored }, { status: 201 })
      }
    }
    throw new Error('URL inesperada en prueba: ' + u)
  }

  const engine = await createNativeEngine({
    catalog: baseCatalog,
    demo: false,
    verifier,
    transport: fakeGithub,
    storageName: 'test-native-' + randomUUID()
  })

  assert.equal((await engine.request('session')).user, null)
  await assert.rejects(() => engine.request('orders'), { status: 401 })
  await assert.rejects(() => engine.request('login', { username: 'admin', password: 'mal', accepted: true, version: '1.2' }), { status: 401 })

  const logged = await engine.request('login', { username: 'admin', password: testPass, accepted: true, version: '1.2' })
  assert.equal(logged.user.username, 'admin')

  const today = caracasDate()
  await engine.request('settings/rate', { rate: '95,50', date: today, source: 'Manual BCV' })
  const meta = await engine.request('meta')
  assert.equal(meta.rate.value, 955000)

  const order = await engine.request('orders', {
    requestId: randomUUID(),
    expectedRate: 955000,
    operatedOn: today,
    customer: 'Carlos Mendoza',
    vehicle: 'Toyota Corolla',
    note: 'Papel cerámico completo',
    lines: [{ sku: 'AH-CER-035', quantity: 1, unitUsd: '120.00' }]
  })
  assert.equal(order.usd, 12000)
  assert.equal(order.due, 12000)

  const payment = await engine.request('payments', {
    requestId: randomUUID(),
    expectedRate: 955000,
    orderId: order.id,
    operatedOn: today,
    method: 'Pago móvil',
    reference: 'PM-9911',
    currency: 'USD',
    amount: '50.00'
  })
  assert.equal(payment.usd, 5000)
  assert.equal((await engine.request('orders')).orders[0].due, 7000)

  await engine.request('expenses', {
    requestId: randomUUID(),
    expectedRate: 955000,
    operatedOn: today,
    kind: 'Compra',
    sku: 'AH-CER-035',
    concept: 'Rollo cerámico 35%',
    supplier: 'Importadora Caracas',
    method: 'Transferencia',
    currency: 'USD',
    amount: '40.00'
  })

  // Publicación y sincronización directa con GitHub
  await engine.request('settings/connection', { repo: 'autoartes/portal' })
  await engine.request('settings/connection/token', { token: 'github_pat_1234567890abcdefghijklmno' })
  const check = await engine.request('settings/connection/check', {})
  assert.equal(check.branch, 'main')

  await engine.request('content', {
    type: 'work',
    id: 'trabajo-corolla-01',
    name: 'Instalación Corolla Cerámico',
    image: 'data:image/jpeg;base64,/9j/AAAA',
    authorized: true
  })

  const syncRes = await engine.request('settings/connection/sync', { repo: 'autoartes/portal', mode: 'enable' })
  assert.equal(syncRes.enabled, true)
  assert.ok(remoteFiles.has('auto-artes/catalogo.json'))
  const syncedJson = JSON.parse(Buffer.from(remoteFiles.get('auto-artes/catalogo.json').content, 'base64').toString('utf8'))
  assert.equal(syncedJson.works.length, 1)
  assert.match(syncedJson.works[0].photo, /^auto-artes\/media\/.*\.jpg$/)
  assert.ok(remoteFiles.has(syncedJson.works[0].photo))

  // Exportar y restaurar respaldo JSON en otra instancia limpia
  const backup = await engine.request('backup')
  assert.equal(backup.format, 'auto-artes.backup.v1')
  assert.equal(JSON.stringify(backup).includes('github_pat_'), false)

  const restoredEngine = await createNativeEngine({
    catalog: baseCatalog,
    demo: false,
    verifier,
    storageName: 'test-restored-' + randomUUID()
  })
  await restoredEngine.request('login', { username: 'admin', password: testPass, accepted: true, version: '1.2' })
  await restoredEngine.request('backup/import', { backup })
  assert.equal((await restoredEngine.request('orders')).orders[0].due, 7000)
  assert.equal((await restoredEngine.request('content')).works.length, 1)
})

test('ningún archivo del paquete contiene enlaces o redirecciones a chatgpt.site o .openai', () => {
  const textExts = new Set(['.html', '.js', '.mjs', '.css', '.json', '.md', '.ejemplo'])
  const forbidden = ['chatgpt.site', 'chatgpt.com/space', '.openai/hosting']
  function scan(dir) {
    for (const entry of readdirSync(dir)) {
      if (entry === 'data' || entry === 'node_modules' || entry === 'scripts') continue
      const full = join(dir, entry)
      const st = statSync(full)
      if (st.isDirectory()) scan(full)
      else if (textExts.has(extname(entry)) && entry !== 'README.md' && entry !== 'VERIFICACION.md') {
        const text = readFileSync(full, 'utf8')
        for (const pattern of forbidden) {
          assert.equal(text.includes(pattern), false, `Patrón prohibido "${pattern}" encontrado en ${full}`)
        }
      }
    }
  }
  scan(rootDir)
})
