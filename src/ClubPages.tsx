import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { clubName, clubSlogan, formatPrice, partnerCategories } from './club'
import type { Agreement, Plan } from './club'
import type { Partner } from './data'
import type { Promo } from './gym'
import { OwnerPromos } from './Gympages'
import './club.css'

type Setter<T> = Dispatch<SetStateAction<T>>

const perkList = (perks: string) =>
  perks
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)

/* ============ ALUNO ============ */

export function StudentClub({
  partners,
  setPartners,
  plans,
  setPlans,
  agreements,
}: {
  partners: Partner[]
  setPartners: Setter<Partner[]>
  plans: Plan[]
  setPlans: Setter<Plan[]>
  agreements: Agreement[]
}) {
  const [view, setView] = useState<'beneficios' | 'planos'>('beneficios')
  const [shownId, setShownId] = useState<number | null>(null)
  const [requested, setRequested] = useState<number[]>([])

  const activePartners = partners.filter((p) => p.active)
  const categories = Array.from(new Set(activePartners.map((p) => p.category)))
  const activePlans = plans.filter((p) => p.active)
  const activeAgreements = agreements.filter((a) => a.active)

  const redeem = (id: number) => {
    if (shownId === id) return
    setShownId(id)
    setPartners((list) => list.map((p) => (p.id === id ? { ...p, redeemed: p.redeemed + 1 } : p)))
  }

  const requestPlan = (id: number) => {
    if (requested.includes(id)) return
    setRequested((list) => [...list, id])
    setPlans((list) => list.map((p) => (p.id === id ? { ...p, requests: p.requests + 1 } : p)))
  }

  return (
    <>
      <div className="club-hero">
        <h1 className="title">{clubName}</h1>
        <span className="club-slogan">{clubSlogan}</span>
      </div>

      <div className="seg">
        <button className={view === 'beneficios' ? 'active' : ''} onClick={() => setView('beneficios')}>Benefícios</button>
        <button className={view === 'planos' ? 'active' : ''} onClick={() => setView('planos')}>Planos</button>
      </div>

      {view === 'beneficios' && (
        <>
          {activePartners.length === 0 && <p className="muted">Nenhum parceiro no momento.</p>}
          {categories.map((cat) => (
            <div key={cat} style={{ display: 'contents' }}>
              <span className="group-title">{cat}</span>
              {activePartners
                .filter((p) => p.category === cat)
                .map((p) => (
                  <section key={p.id} className="card benefit">
                    <div className="badge">{p.discount}%</div>
                    <div className="benefit-info">
                      <h3>{p.name}</h3>
                      <span className="muted">{p.category}</span>
                    </div>
                    {shownId === p.id ? (
                      <span className="code">{p.code}</span>
                    ) : (
                      <button className="btn small" onClick={() => redeem(p.id)}>Resgatar</button>
                    )}
                  </section>
                ))}
            </div>
          ))}
        </>
      )}

      {view === 'planos' && (
        <>
          {activePlans.length === 0 && <p className="muted">Nenhum plano disponível no momento.</p>}
          {activePlans.map((p) => (
            <section key={p.id} className={p.featured ? 'card plan featured' : 'card plan'}>
              <div className="plan-top">
                <h3>
                  {p.name}
                  {p.featured && <span className="pill">Mais escolhido</span>}
                </h3>
                <div className="plan-price">{formatPrice(p.price)} <small>/mês</small></div>
              </div>
              <ul className="perks">
                {perkList(p.perks).map((perk) => <li key={perk}>{perk}</li>)}
              </ul>
              {requested.includes(p.id) ? (
                <p className="sent">Pedido enviado! A recepção vai entrar em contato.</p>
              ) : (
                <button className="btn" onClick={() => requestPlan(p.id)}>Quero este plano</button>
              )}
            </section>
          ))}

          <section className="card">
            <span className="tag">Para empresas</span>
            <p className="long-text">Sua empresa pode ter convênio com a academia. Funcionários conveniados têm desconto no plano. Fale com a recepção.</p>
            {activeAgreements.length > 0 && (
              <div style={{ marginTop: 10 }}>
                {activeAgreements.map((a) => (
                  <div key={a.id} className="agreement">
                    <span>{a.company}</span>
                    <b>{a.discount}% off</b>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}

/* ============ DONO ============ */

function OwnerPartnersEditor({ partners, setPartners }: { partners: Partner[]; setPartners: Setter<Partner[]> }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState(partnerCategories[0])
  const [discount, setDiscount] = useState(10)
  const [code, setCode] = useState('')

  const addPartner = () => {
    if (!name.trim() || !code.trim() || discount < 1) return
    setPartners((list) => [
      ...list,
      { id: Date.now(), name: name.trim(), category, discount, code: code.trim().toUpperCase(), active: true, redeemed: 0 },
    ])
    setName('')
    setCode('')
  }

  const update = (id: number, changes: Partial<Partner>) =>
    setPartners((list) => list.map((p) => (p.id === id ? { ...p, ...changes } : p)))

  const remove = (id: number) => setPartners((list) => list.filter((p) => p.id !== id))

  return (
    <>
      <section className="card">
        <h3>Novo parceiro</h3>
        <div className="form">
          <label className="field">
            <span>Nome da empresa</span>
            <input type="text" placeholder="Ex.: Loja Fit" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Categoria</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {partnerCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Desconto (%)</span>
              <input type="number" min={1} max={90} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
            </label>
          </div>
          <label className="field">
            <span>Código do desconto</span>
            <input type="text" placeholder="Ex.: SPORT10" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <button className="btn" onClick={addPartner}>Adicionar parceiro</button>
        </div>
      </section>

      <h3 className="section-title">Parceiros cadastrados</h3>
      {partners.map((p) => (
        <section key={p.id} className="card partner">
          <div className="row">
            <div>
              <h3>{p.name}</h3>
              <span className="muted">{p.category} · {p.redeemed} resgates</span>
            </div>
            <button
              className={p.active ? 'switch on' : 'switch'}
              onClick={() => update(p.id, { active: !p.active })}
              aria-label={p.active ? 'Desativar parceria' : 'Ativar parceria'}
            >
              <span />
            </button>
          </div>
          <div className="row discount-row">
            <button className="btn small ghost" onClick={() => remove(p.id)}>Remover</button>
            <div className="stepper">
              <button onClick={() => update(p.id, { discount: Math.max(5, p.discount - 5) })}>−</button>
              <b>{p.discount}%</b>
              <button onClick={() => update(p.id, { discount: Math.min(90, p.discount + 5) })}>+</button>
            </div>
          </div>
        </section>
      ))}
    </>
  )
}

function OwnerPlans({ plans, setPlans }: { plans: Plan[]; setPlans: Setter<Plan[]> }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState(100)
  const [perks, setPerks] = useState('')

  const addPlan = () => {
    if (!name.trim() || price <= 0) return
    setPlans((list) => [
      ...list,
      { id: Date.now(), name: name.trim(), price, perks: perks.trim(), active: true, featured: false, requests: 0 },
    ])
    setName('')
    setPerks('')
  }

  const update = (id: number, changes: Partial<Plan>) =>
    setPlans((list) => list.map((p) => (p.id === id ? { ...p, ...changes } : p)))

  const remove = (id: number) => setPlans((list) => list.filter((p) => p.id !== id))

  return (
    <>
      <section className="card">
        <h3>Novo plano</h3>
        <div className="form">
          <div className="field-row">
            <label className="field">
              <span>Nome do plano</span>
              <input type="text" placeholder="Ex.: Trimestral" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span>Valor mensal (R$)</span>
              <input type="number" min={1} step={0.01} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            </label>
          </div>
          <label className="field">
            <span>O que inclui (uma vantagem por linha)</span>
            <textarea rows={3} value={perks} onChange={(e) => setPerks(e.target.value)} />
          </label>
          <button className="btn" onClick={addPlan}>Criar plano</button>
        </div>
      </section>

      <h3 className="section-title">Planos cadastrados</h3>
      {plans.map((p) => (
        <section key={p.id} className="card partner">
          <div className="row">
            <div>
              <h3>
                {p.name}
                <span className={p.active ? 'pill ok' : 'pill'}>{p.active ? 'No ar' : 'Pausado'}</span>
              </h3>
              <span className="muted">{p.requests} interessados</span>
            </div>
            <button
              className={p.active ? 'switch on' : 'switch'}
              onClick={() => update(p.id, { active: !p.active })}
              aria-label={p.active ? 'Pausar plano' : 'Ativar plano'}
            >
              <span />
            </button>
          </div>
          <div className="form" style={{ marginTop: 0 }}>
            <div className="field-row">
              <label className="field">
                <span>Nome</span>
                <input type="text" value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} />
              </label>
              <label className="field">
                <span>Valor mensal (R$)</span>
                <input type="number" min={1} step={0.01} value={p.price} onChange={(e) => update(p.id, { price: Number(e.target.value) })} />
              </label>
            </div>
            <label className="field">
              <span>O que inclui</span>
              <textarea rows={3} value={p.perks} onChange={(e) => update(p.id, { perks: e.target.value })} />
            </label>
            <button className="btn small ghost" onClick={() => remove(p.id)}>Remover plano</button>
          </div>
        </section>
      ))}
    </>
  )
}

function OwnerAgreements({
  agreements,
  setAgreements,
}: {
  agreements: Agreement[]
  setAgreements: Setter<Agreement[]>
}) {
  const [company, setCompany] = useState('')
  const [discount, setDiscount] = useState(10)

  const addAgreement = () => {
    if (!company.trim() || discount < 1) return
    setAgreements((list) => [...list, { id: Date.now(), company: company.trim(), discount, members: 0, active: true }])
    setCompany('')
  }

  const update = (id: number, changes: Partial<Agreement>) =>
    setAgreements((list) => list.map((a) => (a.id === id ? { ...a, ...changes } : a)))

  const remove = (id: number) => setAgreements((list) => list.filter((a) => a.id !== id))

  return (
    <>
      <p className="muted intro-small">Empresas conveniadas: os funcionários têm desconto no plano.</p>

      <section className="card">
        <h3>Novo convênio</h3>
        <div className="form">
          <label className="field">
            <span>Nome da empresa</span>
            <input type="text" placeholder="Ex.: Mercado Bom Preço" value={company} onChange={(e) => setCompany(e.target.value)} />
          </label>
          <label className="field">
            <span>Desconto para os funcionários (%)</span>
            <input type="number" min={1} max={90} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
          </label>
          <button className="btn" onClick={addAgreement}>Adicionar convênio</button>
        </div>
      </section>

      <h3 className="section-title">Empresas conveniadas</h3>
      {agreements.length === 0 && <p className="muted">Nenhum convênio cadastrado.</p>}
      {agreements.map((a) => (
        <section key={a.id} className="card partner">
          <div className="row">
            <div>
              <h3>{a.company}</h3>
              <span className="muted">{a.members} funcionários aderiram</span>
            </div>
            <button
              className={a.active ? 'switch on' : 'switch'}
              onClick={() => update(a.id, { active: !a.active })}
              aria-label={a.active ? 'Pausar convênio' : 'Ativar convênio'}
            >
              <span />
            </button>
          </div>
          <div className="row discount-row">
            <button className="btn small ghost" onClick={() => remove(a.id)}>Remover</button>
            <div className="stepper">
              <button onClick={() => update(a.id, { discount: Math.max(5, a.discount - 5) })}>−</button>
              <b>{a.discount}%</b>
              <button onClick={() => update(a.id, { discount: Math.min(90, a.discount + 5) })}>+</button>
            </div>
          </div>
        </section>
      ))}
    </>
  )
}

export function OwnerClub({
  promos,
  setPromos,
  partners,
  setPartners,
  plans,
  setPlans,
  agreements,
  setAgreements,
}: {
  promos: Promo[]
  setPromos: Setter<Promo[]>
  partners: Partner[]
  setPartners: Setter<Partner[]>
  plans: Plan[]
  setPlans: Setter<Plan[]>
  agreements: Agreement[]
  setAgreements: Setter<Agreement[]>
}) {
  const [view, setView] = useState<'promos' | 'parceiros' | 'planos' | 'convenios'>('planos')

  return (
    <>
      <h1 className="title">Clube</h1>
      <div className="seg four">
        <button className={view === 'planos' ? 'active' : ''} onClick={() => setView('planos')}>Planos</button>
        <button className={view === 'parceiros' ? 'active' : ''} onClick={() => setView('parceiros')}>Parceiros</button>
        <button className={view === 'convenios' ? 'active' : ''} onClick={() => setView('convenios')}>Convênios</button>
        <button className={view === 'promos' ? 'active' : ''} onClick={() => setView('promos')}>Promoções</button>
      </div>

      {view === 'planos' && <OwnerPlans plans={plans} setPlans={setPlans} />}
      {view === 'parceiros' && <OwnerPartnersEditor partners={partners} setPartners={setPartners} />}
      {view === 'convenios' && <OwnerAgreements agreements={agreements} setAgreements={setAgreements} />}
      {view === 'promos' && <OwnerPromos promos={promos} setPromos={setPromos} />}
    </>
  )
}