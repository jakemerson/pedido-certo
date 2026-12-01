import { expect, it } from 'vitest'
import { parsePrice } from './price'

it.each([
  ['12', 1200],
  ['12,5', 1250],
  ['12.55', 1255],
  ['R$ 1.234,56', 123456],
  ['0,09', 9],
  ['0', 0],
  ['999.999,99', 99_999_999],
  ['', null],
  ['  ', null],
  ['12,345', undefined],
  ['-5', undefined],
  ['1e2', undefined],
  ['1.000.000', undefined],
  ['9,90 reais', undefined],
])('converte %j em %s centavos', (input, cents) => {
  expect(parsePrice(input)).toBe(cents)
})
