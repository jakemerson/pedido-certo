import { StrictMode, useEffect, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, ClipboardList, Link2, MessageCircle, ReceiptText } from 'lucide-react'
import '@fontsource-variable/manrope'
import { Editor } from './Editor'
import { OrderForm } from './OrderForm'
import { readMenuLink, type Menu } from './menu'
import './styles.css'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() {
  return window.location.hash
}

function Landing() {
  return (
    <main className="container landing" id="conteudo" tabIndex={-1}>
      <section className="hero">
        <div>
          <h1>Seu cardápio em um link. O pedido no WhatsApp.</h1>
          <p className="intro">Escolha o que está disponível e mande o link. O cliente monta o pedido e envia tudo numa só mensagem.</p>
          <a className="button primary" href="#montar"><ClipboardList aria-hidden="true" />Criar meu cardápio</a>
          <p className="hero-note">Gratuito e sem cadastro. Funciona no navegador.</p>
        </div>
        <div className="hero-preview">
          <div className="receipt">
            <div className="receipt-header">
              <span className="restaurant-icon"><ReceiptText aria-hidden="true" /></span>
              <div><p className="receipt-name">Bolos da Júlia</p><p className="subtle">Exemplo de pedido</p></div>
            </div>
            <ul className="receipt-items">
              <li><span>2 ×</span> Cenoura com chocolate</li>
              <li><span>1 ×</span> Limão</li>
            </ul>
            <p className="receipt-detail"><Check aria-hidden="true" /> Retirada combinada pelo WhatsApp</p>
            <div className="receipt-status"><MessageCircle aria-hidden="true" /> Pedido pronto para enviar</div>
          </div>
        </div>
      </section>
      <ol className="steps">
        <li><ClipboardList aria-hidden="true" /><div><strong>Monte o cardápio</strong><p>Marque os sabores ou pratos do dia.</p></div></li>
        <li><Link2 aria-hidden="true" /><div><strong>Envie o link</strong><p>Compartilhe com quem quer pedir.</p></div></li>
        <li><MessageCircle aria-hidden="true" /><div><strong>Receba o pedido</strong><p>Confira os detalhes na conversa.</p></div></li>
      </ol>
    </main>
  )
}

function CustomerView({ hash }: { hash: string }) {
  const [menu, setMenu] = useState<Menu | null>()
  useEffect(() => {
    let active = true
    readMenuLink(hash).then(
      (value) => { if (active) setMenu(value) },
      () => { if (active) setMenu(null) },
    )
    return () => { active = false }
  }, [hash])

  if (menu === undefined) {
    return <main className="container order-page" id="conteudo" tabIndex={-1}><p role="status">Abrindo cardápio…</p></main>
  }
  if (!menu) {
    return (
      <main className="container order-page" id="conteudo" tabIndex={-1}>
        <h1>Cardápio indisponível</h1>
        <p>Peça ao estabelecimento um novo link do cardápio.</p>
        <a className="button secondary" href="#">Ir para o início</a>
      </main>
    )
  }
  return <OrderForm menu={menu} />
}

function App() {
  const hash = useSyncExternalStore(subscribe, getHash)
  const isCustomer = hash.startsWith('#pedido')
  const isEditor = hash === '#montar'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])

  return (
    <>
      <a className="skip-link" href="#conteudo" onClick={(event) => {
        event.preventDefault()
        document.getElementById('conteudo')?.focus()
      }}>Pular para o conteúdo</a>
      <header className="site-header">
        <div className="container header-inner">
          {isCustomer ? (
            <span className="brand"><ReceiptText aria-hidden="true" />Pedido Certo</span>
          ) : (
            <a className="brand" href="#"><ReceiptText aria-hidden="true" />Pedido Certo</a>
          )}
        </div>
      </header>
      {isCustomer ? (
        <CustomerView key={hash} hash={hash} />
      ) : (
        <>
          {!isEditor && <Landing />}
          <Editor visible={isEditor} />
        </>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
