const fail = message => { throw Object.assign(new Error(message), { status: 400 }) }

export function publication(body, categories) {
  const clean = (key, n, required = true) => {
    const value = typeof body[key] === 'string' ? body[key].trim() : ''
    if ((required && !value) || value.length > n) fail('Revisa los campos de publicación.')
    return value
  }
  const type = clean('type', 16)
  if (!['product', 'work', 'quote'].includes(type)) fail('Tipo no válido.')
  const id = (type === 'product' ? clean('sku', 32).toUpperCase() : clean('id', 40))
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,39}$/.test(id)) fail('Revisa el código.')
  const base = { type, id }
  if (body.remove === true) return { ...base, removed: true }
  if (body.authorized !== true) fail('Confirma que tienes permiso para publicar.')
  if (type === 'quote') return { ...base, author: clean('author', 60), text: clean('text', 480) }
  const name = clean('name', 90)
  if (type === 'work') return { ...base, name }
  const category = clean('category', 32)
  if (!Object.hasOwn(categories, category)) fail('Categoría inválida.')
  const price = clean('price', 10).replace(',', '.')
  const cents = Math.round(Number(price) * 100)
  if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(price) || cents < 1 || cents > 1000000) fail('Precio fuera de rango.')
  return { ...base, sku: id, name, category, unit: clean('unit', 64), description: clean('description', 600), cents }
}

export function normalizeImage(image) {
  if (typeof image !== 'string' || image.length > 700000 || !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(image)) {
    fail('Imagen JPEG inválida o demasiado grande.')
  }
  return image.slice(23)
}

export function combineCatalog(initial, updates) {
  const products = new Map((initial.products || []).map(v => [v.sku, { ...v, type: 'product', id: v.sku, sample: v.sample !== false }]))
  for (const row of updates.filter(v => v.type === 'product')) {
    if (row.removed) products.delete(row.id)
    else products.set(row.id, { ...row, sample: false })
  }
  const works = new Map((initial.works || []).map((v, i) => {
    const id = v.id || ('work-' + (i + 1))
    return [id, { ...v, type: 'work', id }]
  }))
  for (const row of updates.filter(v => v.type === 'work')) {
    if (row.removed) works.delete(row.id)
    else works.set(row.id, row)
  }
  const quotes = new Map((initial.quotes || []).map((v, i) => {
    const id = v.id || ('quote-' + (i + 1))
    return [id, { ...v, type: 'quote', id }]
  }))
  for (const row of updates.filter(v => v.type === 'quote')) {
    if (row.removed) quotes.delete(row.id)
    else quotes.set(row.id, row)
  }
  return {
    categories: initial.categories,
    products: [...products.values()],
    works: [...works.values()],
    quotes: [...quotes.values()]
  }
}
