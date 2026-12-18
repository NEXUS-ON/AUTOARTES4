import { setupLegal } from './legal-ui.js'
import { setupGallery } from './gallery.js'
import { displayDate, fetchRate } from './exchange.js'
import { readLocalPublishedState } from './native-engine.js'
import { escape, showDialog, usd, ves, rateLabel } from './ui.js'

const $ = id => document.getElementById(id)
const slides = [
  ['PAPEL', 'AHUMADO', 'hero', 'peliculas'],
  ['ACCESORIOS', 'PARA TU AUTO', 'accesorios', 'accesorios'],
  ['ILUMINACIÓN', 'LED', 'iluminacion', 'iluminacion'],
  ['SONIDO', 'AUTOMOTRIZ', 'sonido', 'sonido']
]
let slide = 0
let filter = ''
let query = ''
let catalog = { categories: {}, products: [], works: [], quotes: [] }
let meta = { rate: null, legalVersion: '1.2', legalContact: '0424 163 8493' }

function setSlide(index) {
  slide = (index + slides.length) % slides.length
  const [line1, line2, photo, category] = slides[slide]
  $('hero-title').innerHTML = escape(line1) + '<br><em>' + escape(line2) + '</em>'
  $('hero-image').src = 'assets/' + photo + '.webp'
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const node of [$('hero-image'), $('hero-title')]) {
      node.animate([{ opacity: 0.42 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' })
    }
  }
  $('hero-image').classList.toggle('secondary', slide !== 0)
  $('hero-link').dataset.filter = category
  $('slide-count').innerHTML = '0' + (slide + 1) + ' <small>/ 0' + slides.length + '</small>'
}
$('slide-prev').addEventListener('click', () => setSlide(slide - 1))
$('slide-next').addEventListener('click', () => setSlide(slide + 1))
$('hero-link').addEventListener('click', event => {
  $('catalog-search').value = query = ''
  setFilter(event.currentTarget.dataset.filter || '')
})

function normalize(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

function productView(item) {
  return '<article class="product">' +
    (item.photo ? '<img loading="lazy" src="' + escape(item.photo) + '" alt="">' : '') +
    '<p class="eyebrow">' + escape(catalog.categories[item.category]) + '</p>' +
    '<h3>' + escape(item.name) + '</h3>' +
    '<span class="muted">' + escape(item.sku) + (item.sample !== false ? ' · Muestra' : '') + '</span>' +
    '<p class="price">' + usd(item.cents) + '<small>' + (meta.rate ? ves(Math.round(item.cents * meta.rate.value / 10000)) : 'Tasa sin configurar') + '</small></p>' +
    '<button type="button" data-product="' + escape(item.sku) + '">Ver detalle <span class="arrow-ne" aria-hidden="true"></span></button></article>'
}

function products() {
  const rate = meta.rate
  $('catalog-rate').textContent = rate
    ? rateLabel(rate.value) + ' · ' + rate.source + ' · ' + displayDate(rate.date) + (rate.stale ? ' · Última consulta disponible' : '')
    : 'Conversión a bolívares pendiente de tasa.'
  const search = normalize(query)
  const results = catalog.products.filter(item =>
    (!filter || item.category === filter) &&
    normalize(item.name + ' ' + item.sku + ' ' + catalog.categories[item.category]).includes(search)
  )
  $('product-list').innerHTML = results.length ? results.map(productView).join('') : '<p class="muted">No hay productos con ese filtro.</p>'
}

function setFilter(value) {
  filter = value
  for (const button of document.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === filter))
  }
  products()
}

$('all-products').addEventListener('click', () => {
  query = ''
  $('catalog-search').value = ''
  setFilter('')
})
$('categories').addEventListener('click', event => {
  const button = event.target.closest('[data-category]')
  if (!button) return
  $('catalog-search').value = query = ''
  setFilter(button.dataset.category)
  $('productos').scrollIntoView()
})
$('filters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]')
  if (button) setFilter(button.dataset.category)
})
$('catalog-search').addEventListener('input', event => {
  query = event.target.value.trim()
  products()
})
$('product-list').addEventListener('click', event => {
  const sku = event.target.closest('[data-product]')?.dataset.product
  const product = catalog.products.find(item => item.sku === sku)
  if (product) {
    showDialog(
      product.name,
      '<p class="eyebrow">' + escape(catalog.categories[product.category]) + ' · ' + escape(sku) + '</p>' +
      '<p>' + escape(product.description) + '</p>' +
      '<p class="price">' + usd(product.cents) + '<small>' +
      (meta.rate ? ves(Math.round(product.cents * meta.rate.value / 10000)) + ' · ' : '') +
      escape(product.unit) + (product.sample !== false ? ' · Muestra' : '') + '</small></p>' +
      '<a class="button button-gold" href="tel:+584241638493">Llamar para consultar <span class="arrow-ne" aria-hidden="true"></span></a>'
    )
  }
})

setupLegal(() => meta)

function navState() {
  const current = location.hash === '#productos' ? '#catalogo' : location.hash || '#inicio'
  for (const node of document.querySelectorAll('.head nav a')) {
    if (node.getAttribute('href') === current) node.setAttribute('aria-current', 'location')
    else node.removeAttribute('aria-current')
  }
}
window.addEventListener('hashchange', navState)
navState()

async function fetchServerJson(path) {
  if (location.hostname.endsWith('.github.io')) return null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1600)
  try {
    const res = await fetch('/api/' + path, { signal: controller.signal, cache: 'no-store' })
    if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function loadNativeCatalog() {
  const serverCatalog = await fetchServerJson('content')
  if (serverCatalog?.products) return { catalog: serverCatalog, fromServer: true, syncedRate: null }

  let base = null
  let syncedRate = null
  try {
    const synced = await fetch(new URL('./auto-artes/catalogo.json', import.meta.url), { cache: 'no-cache' })
    if (synced.ok) {
      const parsed = await synced.json()
      if (parsed?.categories && Array.isArray(parsed?.products)) {
        base = parsed
        syncedRate = parsed.rate || null
      }
    }
  } catch {}

  if (!base) {
    const fallback = await fetch(new URL('./catalog-data.json', import.meta.url))
    if (!fallback.ok) throw new Error('Catálogo no disponible.')
    base = await fallback.json()
  }

  try {
    const localState = await readLocalPublishedState(base)
    if (localState.hasUpdates && localState.catalog) {
      return { catalog: localState.catalog, fromServer: false, localRate: localState.rate, syncedRate }
    }
    return { catalog: base, fromServer: false, localRate: localState.rate, syncedRate }
  } catch {
    return { catalog: base, fromServer: false, localRate: null, syncedRate }
  }
}

let rateContext = { localRate: null, syncedRate: null, fromServer: false }

async function updateRate() {
  if (rateContext.fromServer) {
    const serverMeta = await fetchServerJson('meta')
    if (serverMeta) {
      meta = serverMeta
      if (catalog.products.length) products()
      return
    }
  }

  if (rateContext.localRate?.mode === 'manual') {
    meta.rate = { ...rateContext.localRate, source: 'Manual' }
    if (catalog.products.length) products()
    return
  }

  try {
    const live = await fetchRate()
    meta.rate = live
    try { localStorage.setItem('aa.bcv.cache', JSON.stringify(live)) } catch {}
  } catch {
    if (rateContext.localRate) {
      meta.rate = { ...rateContext.localRate, stale: true }
    } else if (rateContext.syncedRate) {
      meta.rate = { ...rateContext.syncedRate, stale: true }
    } else {
      try {
        const cached = JSON.parse(localStorage.getItem('aa.bcv.cache') || 'null')
        if (cached?.value) meta.rate = { ...cached, stale: true }
      } catch {}
    }
  }
  if (catalog.products.length) products()
}

try {
  const loaded = await loadNativeCatalog()
  catalog = loaded.catalog
  rateContext = loaded
  $('filters').innerHTML = [['', 'Todos'], ...Object.entries(catalog.categories)]
    .map(([key, title]) => '<button type="button" data-category="' + escape(key) + '">' + escape(title) + '</button>')
    .join('')
  setFilter(filter)
  setupGallery($('work-gallery'), catalog.works || [])
  if (catalog.quotes?.length) {
    const section = document.createElement('section')
    section.className = 'wrap quotes'
    section.id = 'testimonios'
    section.innerHTML = '<div class="section-top"><h2>TESTIMONIOS</h2></div>' +
      catalog.quotes.map(item => '<figure><blockquote>“' + escape(item.text) + '”</blockquote><figcaption>' + escape(item.author) + '</figcaption></figure>').join('')
    $('trabajos').after(section)
  }
} catch {
  $('catalog-rate').textContent = 'Catálogo temporalmente fuera de servicio.'
}

updateRate()
setInterval(() => { if (!document.hidden) updateRate() }, 300000)

window.addEventListener('pageshow', event => { if (event.persisted) location.reload() })
window.addEventListener('storage', event => {
  if (event.key === 'aa.catalog.updated' || event.key === 'aa.public.rate') location.reload()
})
