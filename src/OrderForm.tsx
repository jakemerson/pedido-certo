import { useState, type FormEvent } from 'react'
import { MessageCircle, Minus, Plus } from 'lucide-react'
import { CATEGORIES, type Menu, type Method } from './menu'
import { orderText, summarizeOrder, today, whatsappLink, type Order } from './order'
import { formatPrice } from './price'

const METHOD_LABELS = { pickup: 'Retirada', delivery: 'Entrega' } as const
const MAX_QUANTITY = 99

export function OrderForm({ menu }: { menu: Menu }) {
  const [method, setMethod] = useState<Method>(menu.fulfillment === 'delivery' ? 'delivery' : 'pickup')
  const [quantities, setQuantities] = useState(menu.items.map(() => 0))
  const [address, setAddress] = useState('')
  const [itemError, setItemError] = useState(false)
  const [openedUrl, setOpenedUrl] = useState('')
  const methods: Method[] = menu.fulfillment === 'both' ? ['pickup', 'delivery'] : [menu.fulfillment]
  const summary = summarizeOrder(menu.items, quantities)

  function adjust(index: number, amount: number) {
    setQuantities((previous) => previous.map((quantity, item) =>
      index === item ? Math.max(0, Math.min(MAX_QUANTITY, quantity + amount)) : quantity,
    ))
    setItemError(false)
    setOpenedUrl('')
  }

  function openOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (summary.items.length === 0) {
      setItemError(true)
      form.querySelector<HTMLButtonElement>('[data-add]')?.focus()
      return
    }

    const data = new FormData(form)
    const order: Order = {
      name: String(data.get('customer') ?? ''),
      date: String(data.get('date') ?? ''),
      method, quantities,
      address,
      note: String(data.get('note') ?? ''),
    }
    const url = whatsappLink(orderText(menu, order), menu.phone)
    window.open(url, '_blank', 'noopener,noreferrer')
    setOpenedUrl(url)
  }

  return (
    <main className="container order-page" id="conteudo" tabIndex={-1}>
      <div className="page-heading">
        <p className="category">{CATEGORIES[menu.category].label}</p>
        <h1>{menu.business}</h1>
        <p>Escolha as opções e envie seu pedido pelo WhatsApp.</p>
      </div>
      <form onSubmit={openOrder} className="order-form" onChange={() => setOpenedUrl('')}>
        <section className="panel">
          <h2>Escolha os itens</h2>
          <p>Use os botões para ajustar as quantidades.</p>
          <ul className="menu-list">
            {menu.items.map(({ name, priceCents }, index) => (
              <li className="menu-row" key={name}>
                <div className="menu-item">
                  <strong>{name}</strong>
                  {priceCents !== null && <span className="subtle">{formatPrice(priceCents)}</span>}
                </div>
                <div className="stepper">
                  <button className="icon-button" type="button" disabled={!quantities[index]}
                    aria-label={`Diminuir ${name}`} onClick={() => adjust(index, -1)}><Minus aria-hidden="true" /></button>
                  <output aria-label={`Quantidade de ${name}`}>{quantities[index]}</output>
                  <button className="icon-button" type="button" disabled={quantities[index] >= MAX_QUANTITY} data-add
                    aria-label={`Adicionar ${name}`} onClick={() => adjust(index, 1)}><Plus aria-hidden="true" /></button>
                </div>
              </li>
            ))}
          </ul>
          {itemError && <p className="error" role="alert">Selecione pelo menos um item do cardápio.</p>}
        </section>
        <section className="panel">
          <h2>Detalhes do pedido</h2>
          <div className="fields two-col">
            <div className="field">
              <label htmlFor="customer">Seu nome</label>
              <input id="customer" name="customer" autoComplete="name" maxLength={60} pattern=".*\S.*" required />
            </div>
            <div className="field">
              <label htmlFor="date">Data desejada</label>
              <input id="date" name="date" type="date" min={today()} max="9999-12-31" required />
            </div>
          </div>
          {methods.length === 2 ? (
            <fieldset className="method-group">
              <legend>Como você quer receber?</legend>
              <div className="method-options">
                {methods.map((choice) => (
                  <label className="method-option" key={choice}>
                    <input type="radio" name="method" value={choice} checked={method === choice} onChange={() => setMethod(choice)} />
                    {METHOD_LABELS[choice]}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : <p className="single-method"><strong>Recebimento</strong> {METHOD_LABELS[method]}</p>}
          {method === 'delivery' && (
            <div className="field">
              <label htmlFor="address">Endereço de entrega</label>
              <input id="address" name="address" autoComplete="street-address" maxLength={180}
                placeholder="Rua, número, bairro e complemento…" pattern=".*\S.*" required
                value={address} onChange={(event) => setAddress(event.target.value)} />
            </div>
          )}
          <div className="field">
            <label htmlFor="note">Observações <span className="subtle">(opcional)</span></label>
            <textarea id="note" name="note" rows={2} maxLength={240} />
          </div>
        </section>
        <section className="panel checkout">
          <div>
            <h2>Seu pedido</h2>
            {summary.items.length ? (
              <ul className="order-summary">
                {summary.items.map(({ name, quantity, subtotalCents }) => (
                  <li key={name}>
                    <span>{quantity} × {name}</span>
                    <span>{subtotalCents === null ? 'Valor a combinar' : formatPrice(subtotalCents)}</span>
                  </li>
                ))}
              </ul>
            ) : <p>Os itens escolhidos aparecem aqui.</p>}
            {summary.totalCents !== null && (
              <p className="order-total"><span>{summary.totalLabel}</span> <strong>{formatPrice(summary.totalCents)}</strong></p>
            )}
          </div>
          <button className="button primary" type="submit"><MessageCircle aria-hidden="true" />Abrir pedido no WhatsApp</button>
          <p className="checkout-note" role="status">{openedUrl
            ? 'Confira a mensagem e confirme o envio no WhatsApp.'
            : 'Envie a mensagem pelo WhatsApp para combinar o pedido.'}</p>
          {openedUrl && <a className="button text-button" href={openedUrl} rel="noreferrer">Abrir WhatsApp nesta aba</a>}
        </section>
      </form>
    </main>
  )
}
