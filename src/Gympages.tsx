import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { formatDateBR, isExpired, onlyDigits } from './gym'
import type { GymInfo, Promo } from './gym'
import './gyn.css'

type Setter<T> = Dispatch<SetStateAction<T>>

/* ============ ALUNO ============ */

export function StudentAbout({ info }: { info: GymInfo }) {
  const modalities = info.modalities
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean)

  return (
    <>
      <h1 className="title">Quem somos</h1>

      <section className="card">
        <span className="tag">Nossa história</span>
        <p className="long-text">{info.about}</p>
      </section>

      <section className="card">
        <span className="tag">O que fazemos</span>
        <p className="long-text">{info.whatWeDo}</p>
      </section>

      <section className="card">
        <span className="tag">Modalidades</span>
        <div className="chips">
          {modalities.map((m) => (
            <span key={m} className="chip active">{m}</span>
          ))}
        </div>
      </section>

      <section className="card">
        <span className="tag">Horários</span>
        <p className="long-text">{info.hours}</p>
      </section>
    </>
  )
}

export function StudentContact({ info }: { info: GymInfo }) {
  const phoneDigits = onlyDigits(info.whatsapp)
  const whatsappUrl = `https://wa.me/${phoneDigits.startsWith('55') ? phoneDigits : '55' + phoneDigits}`
  const instagramUrl = `https://instagram.com/${info.instagram.replace('@', '').trim()}`
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.address)}`
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(instagramUrl)}`

  const items = [
    { icon: '💬', label: 'WhatsApp', value: info.whatsapp, href: whatsappUrl },
    { icon: '📸', label: 'Instagram', value: info.instagram, href: instagramUrl },
    { icon: '📞', label: 'Telefone', value: info.phone, href: `tel:${onlyDigits(info.phone)}` },
    { icon: '📍', label: 'Endereço', value: info.address, href: mapUrl },
  ]

  return (
    <>
      <h1 className="title">Fale conosco</h1>
      <p className="muted intro">Toque para abrir direto no seu celular.</p>

      {items.map((item) => (
        <a key={item.label} className="card more-item contact-item" href={item.href} target="_blank" rel="noreferrer">
          <div className="more-icon">{item.icon}</div>
          <div className="more-text">
            <h3>{item.label}</h3>
            <span className="muted">{item.value}</span>
          </div>
          <span className="more-arrow">›</span>
        </a>
      ))}

      <section className="card qr-box">
        <h3>QR code da academia</h3>
        <img src={qrUrl} alt={`QR code do Instagram ${info.instagram}`} />
        <span className="muted">Aponte a câmera para abrir o Instagram da academia.</span>
      </section>
    </>
  )
}

export function StudentPromos({ promos }: { promos: Promo[] }) {
  const visible = promos.filter((p) => p.active)

  return (
    <>
      <h1 className="title">Promoções</h1>
      <p className="muted intro">Ofertas da academia para você aproveitar.</p>
      {visible.length === 0 && <p className="muted">Nenhuma promoção no momento. Volte em breve!</p>}
      {visible.map((p) => (
        <section key={p.id} className="card highlight promo-card">
          <span className="tag">Promoção</span>
          <h3>{p.title}</h3>
          <p className="long-text">{p.description}</p>
          <span className="promo-valid">Válida até {formatDateBR(p.validUntil)}</span>
        </section>
      ))}
    </>
  )
}

/* ============ DONO ============ */

export function OwnerGymEditor({ info, setInfo }: { info: GymInfo; setInfo: Setter<GymInfo> }) {
  const update = (changes: Partial<GymInfo>) => setInfo((prev) => ({ ...prev, ...changes }))

  return (
    <>
      <h1 className="title">Academia</h1>
      <p className="muted intro">O que você alterar aparece na hora no app do aluno.</p>

      <section className="card">
        <h3>Quem somos</h3>
        <div className="form">
          <label className="field">
            <span>Nossa história</span>
            <textarea rows={4} value={info.about} onChange={(e) => update({ about: e.target.value })} />
          </label>
          <label className="field">
            <span>O que fazemos</span>
            <textarea rows={3} value={info.whatWeDo} onChange={(e) => update({ whatWeDo: e.target.value })} />
          </label>
          <label className="field">
            <span>Modalidades (separe por vírgula)</span>
            <input type="text" value={info.modalities} onChange={(e) => update({ modalities: e.target.value })} />
          </label>
          <label className="field">
            <span>Horários (um por linha)</span>
            <textarea rows={4} value={info.hours} onChange={(e) => update({ hours: e.target.value })} />
          </label>
        </div>
      </section>

      <section className="card">
        <h3>Contato</h3>
        <div className="form">
          <label className="field">
            <span>WhatsApp</span>
            <input type="text" value={info.whatsapp} onChange={(e) => update({ whatsapp: e.target.value })} />
          </label>
          <label className="field">
            <span>Instagram</span>
            <input type="text" value={info.instagram} onChange={(e) => update({ instagram: e.target.value })} />
          </label>
          <label className="field">
            <span>Telefone</span>
            <input type="text" value={info.phone} onChange={(e) => update({ phone: e.target.value })} />
          </label>
          <label className="field">
            <span>Endereço</span>
            <input type="text" value={info.address} onChange={(e) => update({ address: e.target.value })} />
          </label>
        </div>
      </section>
    </>
  )
}

export function OwnerPromos({ promos, setPromos }: { promos: Promo[]; setPromos: Setter<Promo[]> }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [validUntil, setValidUntil] = useState('')

  const addPromo = () => {
    if (!title.trim()) return
    setPromos((list) => [
      { id: Date.now(), title: title.trim(), description: description.trim(), validUntil, active: true },
      ...list,
    ])
    setTitle('')
    setDescription('')
    setValidUntil('')
  }

  const update = (id: number, changes: Partial<Promo>) =>
    setPromos((list) => list.map((p) => (p.id === id ? { ...p, ...changes } : p)))

  const remove = (id: number) => setPromos((list) => list.filter((p) => p.id !== id))

  return (
    <>
      <section className="card">
        <h3>Nova promoção</h3>
        <div className="form">
          <label className="field">
            <span>Título</span>
            <input type="text" placeholder="Ex.: Semana do aluno" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="field">
            <span>Descrição</span>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label className="field">
            <span>Válida até</span>
            <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
          </label>
          <button className="btn" onClick={addPromo}>Publicar promoção</button>
        </div>
      </section>

      <h3 className="section-title">Promoções cadastradas</h3>
      {promos.length === 0 && <p className="muted">Nenhuma promoção cadastrada.</p>}
      {promos.map((p) => {
        const expired = isExpired(p.validUntil)
        return (
          <section key={p.id} className="card partner">
            <div className="row">
              <div>
                <h3>
                  {p.title}
                  <span className={expired ? 'pill' : p.active ? 'pill ok' : 'pill'}>
                    {expired ? 'Expirada' : p.active ? 'No ar' : 'Pausada'}
                  </span>
                </h3>
                <span className="muted">Válida até {formatDateBR(p.validUntil)}</span>
              </div>
              <button
                className={p.active ? 'switch on' : 'switch'}
                onClick={() => update(p.id, { active: !p.active })}
                aria-label={p.active ? 'Pausar promoção' : 'Ativar promoção'}
              >
                <span />
              </button>
            </div>
            <div className="row discount-row">
              <span className="muted">{p.description || 'Sem descrição'}</span>
              <button className="btn small ghost" onClick={() => remove(p.id)}>Remover</button>
            </div>
          </section>
        )
      })}
    </>
  )
}