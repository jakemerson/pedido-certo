import { isPriceCents } from './price'

export const CATEGORIES = {
  bolos: { label: 'Bolos', options: ['Brigadeiro', 'Cenoura com chocolate', 'Limão'] },
  marmitas: { label: 'Marmitas', options: ['Frango grelhado', 'Carne de panela', 'Vegetariana'] },
  doces: { label: 'Doces', options: ['Brigadeiro', 'Beijinho', 'Brownie'] },
  outros: { label: 'Outros produtos', options: [] },
} as const

export type Category = keyof typeof CATEGORIES
export type Method = 'pickup' | 'delivery'
export type Fulfillment = Method | 'both'

export interface MenuItem {
  name: string
  priceCents: number | null
}

export interface Menu {
  business: string
  phone: string
  category: Category
  fulfillment: Fulfillment
  items: MenuItem[]
}

export const URL_LIMIT = 1200
export const ITEM_LIMIT = 12
export const ITEM_LENGTH = 42
export const BUSINESS_LENGTH = 48
const MAX_MENU_BYTES = 4096
const HASH_PREFIX = '#pedido=2.'

export function cleanLine(text: string) {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ')
}

export function normalizePhone(input: string) {
  const phone = input.trim()
  if (!/^\+?[\d ().-]+$/.test(phone)) return null

  const digits = phone.replace(/\D/g, '')
  const international = phone.startsWith('+') || digits.length >= 12 ? digits : '55' + digits
  return /^55[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(international) ? international : null
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && Object.hasOwn(CATEGORIES, value)
}

export function isFulfillment(value: unknown): value is Fulfillment {
  return value === 'pickup' || value === 'delivery' || value === 'both'
}

function isLine(value: unknown, limit: number): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= limit && value === cleanLine(value)
}

function parseItem(value: unknown, supportsPrices: boolean): MenuItem {
  if (isLine(value, ITEM_LENGTH)) return { name: value, priceCents: null }
  if (supportsPrices && Array.isArray(value) && value.length === 2
    && isLine(value[0], ITEM_LENGTH) && isPriceCents(value[1])) {
    return { name: value[0], priceCents: value[1] }
  }
  throw new Error('Revise os nomes e os preços do cardápio.')
}

function parseMenu(data: unknown, supportsPrices: boolean): Menu {
  if (!Array.isArray(data) || data.length !== 5) throw new Error('Cardápio inválido.')

  const [business, phone, category, fulfillment, rawItems] = data
  if (!isLine(business, BUSINESS_LENGTH) || typeof phone !== 'string' || normalizePhone(phone) !== phone
    || !isCategory(category) || !isFulfillment(fulfillment)
    || !Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > ITEM_LIMIT) {
    throw new Error('Revise o nome, o WhatsApp e as opções do cardápio.')
  }
  const items = rawItems.map((item: unknown) => parseItem(item, supportsPrices))
  const unique = new Set(items.map((item) => item.name.toLocaleLowerCase('pt-BR')))
  if (unique.size !== items.length) throw new Error('Use nomes diferentes para as opções marcadas.')

  return { business, phone, category, fulfillment, items }
}

export async function createMenuLink(menu: Menu, base: string) {
  const items = menu.items.map(({ name, priceCents }) => priceCents === null ? name : [name, priceCents])
  const data = [menu.business, menu.phone, menu.category, menu.fulfillment, items]
  parseMenu(data, true)

  const compressed = new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('deflate'))
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer())
  const encoded = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
  const url = new URL(base)
  url.search = ''
  url.hash = HASH_PREFIX + encoded
  if (url.href.length > URL_LIMIT) {
    throw new Error('O link ficou longo. Desmarque algumas opções ou encurte seus nomes.')
  }
  return url.href
}

export async function readMenuLink(hash: string): Promise<Menu> {
  const match = hash.length <= URL_LIMIT && /^#pedido=([12])\.([A-Za-z0-9_-]+)$/.exec(hash)
  if (!match) {
    throw new Error('Link de cardápio inválido.')
  }
  const [, version, encoded] = match

  const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  const reader = stream.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let json = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_MENU_BYTES) throw new Error('Cardápio muito grande.')
      json += decoder.decode(value, { stream: true })
    }
    return parseMenu(JSON.parse(json + decoder.decode()), version === '2')
  } finally {
    await reader.cancel().catch(() => {})
  }
}
