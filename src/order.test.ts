import { expect, it } from 'vitest'
import type { Menu } from './menu'
import { orderText, summarizeOrder, whatsappLink, type Order } from './order'

const menu: Menu = {
  business: 'Bolos da Ana',
  phone: '5511999990000',
  category: 'bolos',
  fulfillment: 'both',
  items: [{ name: 'Brigadeiro', priceCents: 1255 }, { name: 'Limão', priceCents: null }],
}
const order: Order = {
  name: 'João',
  date: '2026-12-10',
  method: 'delivery',
  address: 'Rua das Flores, 15',
  note: 'Deixar na portaria',
  quantities: [2, 0],
}

it('leva a seleção com quantidades, entrega e observação ao WhatsApp comercial', () => {
  const url = new URL(whatsappLink(orderText(menu, order), menu.phone))
  expect(url.origin + url.pathname).toBe('https://wa.me/5511999990000')
  const message = url.searchParams.get('text')?.replace(/\u00a0/g, ' ')
  expect(message).toContain('2 × Brigadeiro')
  expect(message).toContain('R$ 12,55 cada')
  expect(message).toContain('Total dos itens: R$ 25,10')
  expect(message).toContain('Cliente: João')
  expect(message).toContain('Data desejada: 10/12/2026')
  expect(message).toContain('Entrega: Rua das Flores, 15')
  expect(message).toContain('Deixar na portaria')
  expect(message).not.toContain('Limão')
})

it('calcula subtotal em centavos e identifica itens com valor a combinar', () => {
  expect(summarizeOrder(menu.items, [3, 1])).toMatchObject({ totalCents: 3765, totalLabel: 'Subtotal dos itens com preço' })
  const message = orderText(menu, { ...order, quantities: [3, 1] }).replace(/\u00a0/g, ' ')
  expect(message).toContain('Subtotal dos itens com preço: R$ 37,65')
  expect(message).toContain('1 × Limão (valor a combinar)')
})

it('preserva pedido sem preço e calcula total zero para item gratuito', () => {
  const noPrice = orderText(menu, { ...order, quantities: [0, 1] })
  expect(noPrice).not.toMatch(/total/i)
  const free = [{ name: 'Brinde', priceCents: 0 }]
  expect(summarizeOrder(free, [1])).toMatchObject({ totalCents: 0, totalLabel: 'Total dos itens' })
})

it('omite endereço e observação quando passa para retirada sem observação', () => {
  const message = orderText(menu, { ...order, method: 'pickup', note: '  ' })
  expect(message).toContain('Recebimento: Retirada')
  expect(message).not.toContain(order.address)
  expect(message).not.toContain('Observações:')
})
