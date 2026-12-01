import { cleanLine, type Menu, type MenuItem, type Method } from './menu'
import { formatPrice } from './price'

export interface Order {
  name: string
  date: string
  method: Method
  address: string
  note: string
  quantities: number[]
}

export function summarizeOrder(items: MenuItem[], quantities: number[]) {
  const selected = items.flatMap((item, index) => {
    const quantity = quantities[index]
    if (!(quantity > 0)) return []
    const subtotalCents = item.priceCents === null ? null : item.priceCents * quantity
    return [{ ...item, quantity, subtotalCents }]
  })
  const subtotals = selected.flatMap((item) => item.subtotalCents === null ? [] : [item.subtotalCents])
  const hasUnpricedItems = subtotals.length < selected.length
  return {
    items: selected,
    totalCents: subtotals.length ? subtotals.reduce((total, value) => total + value, 0) : null,
    totalLabel: hasUnpricedItems ? 'Subtotal dos itens com preço' : 'Total dos itens',
  }
}

export function orderText(menu: Menu, order: Order) {
  const summary = summarizeOrder(menu.items, order.quantities)
  const items = summary.items.map(({ name, quantity, priceCents }) =>
    `${quantity} × ${name} (${priceCents === null ? 'valor a combinar' : `${formatPrice(priceCents)} cada`})`,
  )
  const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })
    .format(new Date(order.date + 'T12:00:00'))
  const fulfillment = order.method === 'delivery' ? `Entrega: ${cleanLine(order.address)}` : 'Recebimento: Retirada'

  return [
    `Olá, ${menu.business}! Gostaria de fazer um pedido.`,
    '',
    ...items,
    ...(summary.totalCents === null ? [] : [`${summary.totalLabel}: ${formatPrice(summary.totalCents)}`]),
    '',
    `Cliente: ${cleanLine(order.name)}`,
    `Data desejada: ${date}`,
    fulfillment,
    ...(order.note.trim() ? [`Observações: ${order.note.trim()}`] : []),
  ].join('\n')
}

export function whatsappLink(message: string, number = '') {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function today() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
