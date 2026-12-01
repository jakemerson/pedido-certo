import { describe, expect, it } from 'vitest'
import { createMenuLink, normalizePhone, readMenuLink, URL_LIMIT, type Menu } from './menu'

const menu: Menu = {
  business: 'Cozinha da Júlia',
  phone: '5511999990000',
  category: 'marmitas',
  fulfillment: 'both',
  items: [
    { name: 'Frango à milanesa', priceCents: 1905 },
    { name: 'Feijão com abóbora', priceCents: 0 },
    { name: 'Edição 🍋', priceCents: null },
  ],
}

describe('cardápio no link', () => {
  it('normaliza número com ou sem o código do Brasil e preserva o DDD 55', () => {
    expect(normalizePhone('+55 (11) 99999-0000')).toBe('5511999990000')
    expect(normalizePhone('(55) 99999-0000')).toBe('5555999990000')
    expect(normalizePhone('telefone')).toBeNull()
    expect(normalizePhone('abc11 99999-0000')).toBeNull()
    expect(normalizePhone('+1 9999999999')).toBeNull()
  })

  it('armazena o cardápio no fragmento, preservando os acentos e o subdiretório', async () => {
    const url = new URL(await createMenuLink(menu, 'https://example.test/apps/pedido/#montar'))
    expect(url.pathname).toBe('/apps/pedido/')
    expect(url.search).toBe('')
    expect(url.hash).toMatch(/^#pedido=2\.[\w-]+$/)
    expect(url.href.length).toBeLessThan(300)
    await expect(readMenuLink(url.hash)).resolves.toEqual(menu)
  })

  it('preserva um link da versão anterior com os itens sem preço', async () => {
    const originalHash = '#pedido=1.eJyLVnLKz8kvVkhJVPA6vCsnM1FJR8nU1NDQEgQMDAwMlHSUkkAqwHRJhpJOtJJTUWZ6YkpqZlG-ko6Sc2pefmlRokJyfq5CckZ-cn5OYkmqko6ST2bu4cX5SrGxANqoH7g'
    const oldMenu = await readMenuLink(originalHash)
    expect(oldMenu.business).toBe('Bolos da Júlia')
    expect(oldMenu.items).toEqual([
      { name: 'Brigadeiro', priceCents: null },
      { name: 'Cenoura com chocolate', priceCents: null },
      { name: 'Limão', priceCents: null },
    ])
  })

  it('rejeita formato sem versão conhecida, conteúdo alterado e links extensos', async () => {
    const url = new URL(await createMenuLink(menu, 'https://example.test/'))
    await expect(readMenuLink(url.hash.replace('2.', '9.'))).rejects.toThrow()
    await expect(readMenuLink(url.hash.slice(0, -8))).rejects.toThrow()
    await expect(readMenuLink('#pedido=1.' + 'a'.repeat(URL_LIMIT))).rejects.toThrow()
  })

  it('rejeita opções duplicadas e aplica o limite ao link completo', async () => {
    const items = [{ name: 'Pão', priceCents: 100 }, { name: 'pão', priceCents: 200 }]
    await expect(createMenuLink({ ...menu, items }, 'https://example.test/')).rejects.toThrow(/nomes diferentes/)
    const longBase = 'https://example.test/' + 'a'.repeat(URL_LIMIT)
    await expect(createMenuLink(menu, longBase)).rejects.toThrow(/longo/)
  })

  it.each([-1, 12.34, 100_000_000])('rejeita preço em centavos inválido (%s)', async (priceCents) => {
    await expect(createMenuLink({ ...menu, items: [{ name: 'Pão', priceCents }] }, 'https://example.test/')).rejects.toThrow()
  })
})
