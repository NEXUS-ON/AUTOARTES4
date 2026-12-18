import { createNativeEngine } from './native-engine.js'
import { setupOperations } from './ops.js'
import { setupLegal } from './legal-ui.js'
import { api } from './ui.js'

const root = document.getElementById('ops-root')
let metadata = { demo: false, native: true, legalVersion: '1.2', legalContact: '0424 163 8493', rate: null }
setupLegal(() => metadata)

async function loadBaseCatalog() {
  try {
    const synced = await fetch(new URL('./auto-artes/catalogo.json', import.meta.url), { cache: 'no-cache' })
    if (synced.ok) {
      const data = await synced.json()
      if (data?.categories && Array.isArray(data?.products)) return data
    }
  } catch {}
  const response = await fetch(new URL('./catalog-data.json', import.meta.url))
  if (!response.ok) throw new Error('Catálogo base no disponible.')
  return response.json()
}

async function detectServerApi() {
  const params = new URLSearchParams(location.search)
  if (params.get('nativo') === '1' || location.hostname.endsWith('.github.io')) return null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1800)
  try {
    const res = await fetch('/api/meta', { signal: controller.signal, cache: 'no-store' })
    if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) return null
    const payload = await res.json()
    if (!payload || typeof payload.legalVersion !== 'string') return null
    return payload
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

try {
  const catalog = await loadBaseCatalog()
  const params = new URLSearchParams(location.search)
  const wantDemo = params.get('demo') === '1' || params.get('muestra') === '1'
  const serverMeta = wantDemo ? null : await detectServerApi()

  if (serverMeta) {
    metadata = serverMeta
    Object.assign(catalog, await api('content').catch(() => ({})))
    await setupOperations({
      catalog,
      meta: metadata,
      onMeta: value => { metadata = value }
    })
  } else {
    const engine = await createNativeEngine({ catalog, demo: wantDemo })
    metadata = await engine.request('meta')
    const nativeCatalog = await engine.request('content')
    await setupOperations({
      catalog: nativeCatalog,
      meta: metadata,
      request: engine.request,
      onMeta: value => { metadata = value }
    })
  }
} catch (error) {
  root.innerHTML = '<div class="ops-surface"><p role="alert">No se pudo inicializar el panel (' + (error?.message || 'error desconocido') + ').</p><a class="button button-outline" href="admin.html">Reintentar</a></div>'
  root.setAttribute('aria-busy', 'false')
}
