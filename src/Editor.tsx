import { useRef, useState, type FormEvent } from 'react'
import { Check, Copy, ExternalLink, Link2, MessageCircle, Plus, X } from 'lucide-react'
import {
  BUSINESS_LENGTH, CATEGORIES, ITEM_LENGTH, ITEM_LIMIT, cleanLine, createMenuLink,
  isCategory, isFulfillment, normalizePhone, type Category, type Fulfillment, type MenuItem,
} from './menu'
import { whatsappLink } from './order'
import { parsePrice } from './price'

interface Option { id: number; name: string; price: string; available: boolean }
interface Draft { business: string; phone: string; category: Category; fulfillment: Fulfillment; options: Option[] }
const STORE_KEY = 'pedido-certo:rascunho:1'
const EMPTY_DRAFT: Draft = { business: '', phone: '', category: 'bolos', fulfillment: 'both', options: [] }

function readDraft(): Draft {
  try {
    const stored = localStorage.getItem(STORE_KEY)
    if (!stored) return EMPTY_DRAFT
    const draft: Draft = JSON.parse(stored)
    if (typeof draft.business !== 'string' || typeof draft.phone !== 'string'
      || !isCategory(draft.category) || !isFulfillment(draft.fulfillment) || !Array.isArray(draft.options)
      || draft.options.length > ITEM_LIMIT || !draft.options.every((option) => option
        && Number.isSafeInteger(option.id) && typeof option.name === 'string' && typeof option.available === 'boolean')) {
      return EMPTY_DRAFT
    }
    return {
      ...draft,
      options: draft.options.map((option) => ({ ...option, price: typeof option.price === 'string' ? option.price : '' })),
    }
  } catch {
    return EMPTY_DRAFT
  }
}

export function Editor({ visible }: { visible: boolean }) {
  const [draft, setDraft] = useState(readDraft)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [invalidPriceId, setInvalidPriceId] = useState<number | null>(null)
  const [storageError, setStorageError] = useState(false)
  const [copyState, setCopyState] = useState('')
  const [busy, setBusy] = useState(false)
  const revision = useRef(0)
  const linkField = useRef<HTMLInputElement>(null)
  const sharePanel = useRef<HTMLDivElement>(null)
  const suggestions = CATEGORIES[draft.category].options
  const selected = draft.options.filter((option) => option.available && cleanLine(option.name)).length

  function update(patch: Partial<Draft>) {
    revision.current += 1
    setResult('')
    setCopyState('')
    setError('')
    setInvalidPriceId(null)
    const next = { ...draft, ...patch }
    setDraft(next)
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function addOptions(names: readonly string[]) {
    const existing = new Set(draft.options.map((option) => cleanLine(option.name).toLocaleLowerCase('pt-BR')))
    const available = names.filter((name) => !existing.has(name.toLocaleLowerCase('pt-BR')))
      .slice(0, ITEM_LIMIT - draft.options.length)
    let lastId = Math.max(0, ...draft.options.map((option) => option.id))
    update({ options: [...draft.options, ...available.map((name) => ({ name, id: ++lastId, price: '', available: true }))] })
  }

  function editOption(id: number, patch: Partial<Option>) {
    update({ options: draft.options.map((option) => option.id === id ? { ...option, ...patch } : option) })
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const business = cleanLine(draft.business)
    const phone = normalizePhone(draft.phone)
    const checkedOptions = draft.options.filter((option) => option.available)
    if (!business) {
      setError('Informe o nome do negócio.')
      form.querySelector<HTMLInputElement>('#business')?.focus()
      return
    }
    if (!phone) {
      setError('Digite um WhatsApp brasileiro com DDD, como (11) 99999-0000.')
      form.querySelector<HTMLInputElement>('#phone')?.focus()
      return
    }
    if (!checkedOptions.length || checkedOptions.some((option) => !cleanLine(option.name))) {
      setError('Preencha e marque pelo menos uma opção do cardápio. Dê um nome a cada opção marcada.')
      const empty = checkedOptions.find((option) => !cleanLine(option.name))
      form.querySelector<HTMLElement>(empty ? `#option-${empty.id}` : '#add-option')?.focus()
      return
    }

    const items: MenuItem[] = []
    for (const option of checkedOptions) {
      const name = cleanLine(option.name)
      const priceCents = parsePrice(option.price)
      if (priceCents === undefined) {
        setInvalidPriceId(option.id)
        setError(`Revise o preço de ${name}. Use um valor de 0 a 999.999,99 ou deixe em branco.`)
        form.querySelector<HTMLInputElement>(`#price-${option.id}`)?.focus()
        return
      }
      items.push({ name, priceCents })
    }

    const currentRevision = revision.current
    setBusy(true)
    setError('')
    try {
      const link = await createMenuLink({
        business, phone, category: draft.category, fulfillment: draft.fulfillment,
        items,
      }, window.location.href)
      if (revision.current === currentRevision) {
        setResult(link)
        setCopyState('')
        if (window.location.hash === '#montar') {
          requestAnimationFrame(() => {
            if (window.location.hash === '#montar') sharePanel.current?.focus()
          })
        }
      }
    } catch (reason) {
      if (revision.current === currentRevision) {
        const supported = typeof CompressionStream === 'function'
        setError(supported && reason instanceof Error ? reason.message : 'Abra em um navegador atualizado para gerar o link.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function copyLink() {
    const currentRevision = revision.current
    try {
      await navigator.clipboard.writeText(result)
      if (currentRevision === revision.current) setCopyState('Link copiado.')
    } catch {
      if (currentRevision !== revision.current) return
      linkField.current?.focus()
      linkField.current?.select()
      setCopyState('Link selecionado. Use a opção de copiar do navegador.')
    }
  }

  return (
    <main id={visible ? 'conteudo' : undefined} className="container workspace" tabIndex={-1} hidden={!visible}>
      <div className="page-heading">
        <h1>Monte seu cardápio</h1>
        <p>Escolha o que está disponível e gere um link para seus clientes.</p>
        {!storageError && <small className="subtle">Seu rascunho é salvo neste navegador.</small>}
      </div>
      <div className="workspace-grid">
        <form className="editor-form" onSubmit={generate} noValidate>
          <section className="panel">
            <h2>Seu negócio</h2>
            <div className="fields two-col">
              <div className="field">
                <label htmlFor="business">Nome do negócio</label>
                <input id="business" name="business" autoComplete="organization" maxLength={BUSINESS_LENGTH} placeholder="Bolos da Júlia…" required value={draft.business} onChange={(event) => update({ business: event.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="phone">Seu WhatsApp</label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={25} placeholder="(11) 99999-0000…" required value={draft.phone} onChange={(event) => update({ phone: event.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="category">O que você vende</label>
                <select id="category" name="category" value={draft.category} onChange={(event) => {
                  if (isCategory(event.target.value)) update({ category: event.target.value })
                }}>
                  {Object.entries(CATEGORIES).map(([category, data]) => <option key={category} value={category}>{data.label}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="fulfillment">Forma de recebimento</label>
                <select id="fulfillment" name="fulfillment" value={draft.fulfillment} onChange={(event) => {
                  if (isFulfillment(event.target.value)) update({ fulfillment: event.target.value })
                }}>
                  <option value="both">Retirada ou entrega</option>
                  <option value="pickup">Só retirada</option>
                  <option value="delivery">Só entrega</option>
                </select>
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>Opções do cardápio</h2>
                <p>Marque os sabores ou pratos que quer oferecer. O preço por unidade é opcional.</p>
              </div>
              <span className="count" aria-label={`${selected} opções disponíveis`}>{selected} disponíveis</span>
            </div>
            {draft.options.length > 0 ? (
              <ul className="option-list">
                {draft.options.map((option, index) => (
                  <li key={option.id} className="option-row">
                    <label className="checkbox-hit">
                      <input type="checkbox" name="available" checked={option.available}
                        aria-label={`Disponível: ${cleanLine(option.name) || `opção ${index + 1}`}`}
                        onChange={(event) => editOption(option.id, { available: event.target.checked })} />
                    </label>
                    <input id={`option-${option.id}`} name="menu-item" aria-label={`Opção ${index + 1}`} placeholder="Nome do sabor ou prato…" maxLength={ITEM_LENGTH}
                      value={option.name} onChange={(event) => editOption(option.id, { name: event.target.value })} />
                    <label className="option-price">
                      <span aria-hidden="true">R$</span>
                      <input id={`price-${option.id}`} name="menu-price" inputMode="decimal" placeholder="Preço" maxLength={18}
                        aria-label={`Preço de ${cleanLine(option.name) || `opção ${index + 1}`}`}
                        aria-invalid={invalidPriceId === option.id || undefined}
                        aria-describedby={invalidPriceId === option.id ? 'editor-error' : undefined}
                        value={option.price} onChange={(event) => editOption(option.id, { price: event.target.value })} />
                    </label>
                    <button className="icon-button" type="button" aria-label={`Remover ${cleanLine(option.name) || `opção ${index + 1}`}`}
                      onClick={() => update({ options: draft.options.filter((item) => item.id !== option.id) })}><X aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            ) : <p className="empty">Adicione sua primeira opção ou use as sugestões da categoria.</p>}
            <div className="actions">
              <button className="button secondary" id="add-option" type="button" disabled={draft.options.length >= ITEM_LIMIT}
                onClick={() => {
                  const lastId = Math.max(0, ...draft.options.map((option) => option.id))
                  update({ options: [...draft.options, { id: lastId + 1, name: '', price: '', available: true }] })
                  requestAnimationFrame(() => document.getElementById(`option-${lastId + 1}`)?.focus())
                }}><Plus aria-hidden="true" />Adicionar opção</button>
              {suggestions.length > 0 && (
                <button className="button text-button" type="button"
                  disabled={draft.options.length >= ITEM_LIMIT || suggestions.every((name) =>
                    draft.options.some((option) => cleanLine(option.name).toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')))}
                  onClick={() => addOptions(suggestions)}>Usar sugestões</button>
              )}
            </div>
            {draft.options.length >= ITEM_LIMIT && <p className="subtle">Limite de {ITEM_LIMIT} opções por cardápio.</p>}
          </section>
          {error && <p id="editor-error" className="error" role="alert">{error}</p>}
          {storageError && <p className="error" role="status">O navegador bloqueou o salvamento do rascunho. Mantenha esta página aberta enquanto edita.</p>}
          <button className="button primary" type="submit" disabled={busy}>
            <Link2 aria-hidden="true" />{busy ? 'Gerando link…' : 'Gerar link do cardápio'}
          </button>
        </form>
        <aside className="panel share-panel" aria-labelledby="share-heading">
          <span className="restaurant-icon"><Link2 aria-hidden="true" /></span>
          <h2 id="share-heading">Compartilhe com o cliente</h2>
          <p>Cada link leva as opções marcadas no momento. Se mudar o cardápio, gere e envie um novo link.</p>
          {result ? (
            <div className="share-result" ref={sharePanel} tabIndex={-1}>
              <div className="field">
                <label htmlFor="share-link">Link para o cliente</label>
                <input id="share-link" ref={linkField} type="url" readOnly value={result} onFocus={(event) => event.currentTarget.select()} />
              </div>
              <button className="button secondary" type="button" onClick={copyLink}>
                {copyState === 'Link copiado.' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}Copiar link
              </button>
              <a className="button primary" href={whatsappLink(`Veja o cardápio e monte seu pedido:\n${result}`)} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden="true" />Compartilhar no WhatsApp
              </a>
              <a className="button text-button" href={result} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" />Ver como cliente
              </a>
              <span className="copy-status" role="status">{copyState}</span>
            </div>
          ) : <p className="empty">Seu link aparece aqui depois de gerar o cardápio.</p>}
        </aside>
      </div>
    </main>
  )
}
