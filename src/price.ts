const MAX_PRICE_CENTS = 99_999_999
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function isPriceCents(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= MAX_PRICE_CENTS
}

export function parsePrice(input: string): number | null | undefined {
  const text = input.trim()
  if (!text) return null

  const amount = text.replace(/^R\$\s*/, '')
  const brazilian = /^(?:\d{1,6}|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/
  const decimalPoint = /^\d{1,6}\.\d{1,2}$/

  let normalized = amount
  if (brazilian.test(amount)) {
    normalized = amount.replaceAll('.', '').replace(',', '.')
  } else if (!decimalPoint.test(amount)) {
    return undefined
  }

  const [whole, fractional = ''] = normalized.split('.')
  const cents = Number(whole) * 100 + Number(fractional.padEnd(2, '0'))
  return isPriceCents(cents) ? cents : undefined
}

export function formatPrice(cents: number) {
  return currency.format(cents / 100)
}
