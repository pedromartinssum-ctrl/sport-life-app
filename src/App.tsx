import { useState } from 'react'
import type { CSSProperties, Dispatch, SetStateAction } from 'react'
import {
  accentOptions,
  classDays,
  classPresets,
  currentStudentId,
  gymName,
  gymStats,
  initialClasses,
  initialPartners,
  initialStudents,
  studentPlan,
  studentStreak,
  weekDone,
  weekLabels,
  workouts,
} from './data'
import type { ClassItem, Partner, Student } from './data'
import { initialGymInfo, initialPromos } from './gym'
import type { GymInfo, Promo } from './gym'
import { initialAgreements, initialPlans } from './club'
import type { Agreement, Plan } from './club'
import StudentWorkouts from './Studentworkouts'
import OwnerStudents from './OwnerStudents'
import { OwnerGymEditor, StudentAbout, StudentContact, StudentPromos } from './Gympages'
import { OwnerClub, StudentClub } from './ClubPages'
import './extra.css'

type Mode = 'aluno' | 'dono'
type Setter<T> = Dispatch<SetStateAction<T>>
type TabItem = { id: string; label: string; icon: string }

const studentTabs: TabItem[] = [
  { id: 'inicio', label: 'Início', icon: '🏠' },
  { id: 'treinos', label: 'Treinos', icon: '🏋️' },
  { id: 'aulas', label: 'Aulas', icon: '📅' },
  { id: 'clube', label: 'Clube', icon: '🎟️' },
  { id: 'mais', label: 'Mais', icon: '☰' },
]

const ownerTabs: TabItem[] = [
  { id: 'painel', label: 'Painel', icon: '📊' },
  { id: 'alunos', label: 'Alunos', icon: '🧑‍🤝‍🧑' },
  { id: 'agenda', label: 'Agenda', icon: '🗓️' },
  { id: 'clube', label: 'Clube', icon: '🏷️' },
  { id: 'academia', label: 'Academia', icon: '🏢' },
]

const moreScreens = ['promocoes', 'quemsomos', 'contato', 'perfil']

const moreItems = [
  { id: 'promocoes', icon: '🔥', label: 'Promoções', text: 'Ofertas da academia' },
  { id: 'quemsomos', icon: '🏢', label: 'Quem somos', text: 'História, modalidades e horários' },
  { id: 'contato', icon: '📞', label: 'Fale conosco', text: 'WhatsApp, Instagram e endereço' },
  { id: 'perfil', icon: '👤', label: 'Perfil', text: 'Seus dados e cor do aplicativo' },
]

const formatDate = (iso: string) => (iso ? iso.split('-').reverse().join('/') : 'a definir')

const loadAccent = () => {
  try {
    return localStorage.getItem('sportlife-accent') || accentOptions[0]
  } catch {
    return accentOptions[0]
  }
}

/* ============ ÁREA DO ALUNO ============ */

function StudentHome({ student, goTo }: { student: Student; goTo: (tab: string) => void }) {
  const base = workouts.find((w) => w.id === student.workoutId) ?? workouts[0]
  const customDays = (student.days ?? []).filter((d) => d.exercises.length > 0)
  const hasCustom = customDays.length > 0
  const totalExercises = customDays.reduce((sum, d) => sum + d.exercises.length, 0)
  const done = weekDone.filter(Boolean).length
  const a = student.assessment

  return (
    <>
      <p className="hello">Olá, {student.name} 👋</p>
      <h1 className="title">Bora treinar?</h1>

      <section className="card highlight">
        <span className="tag">Seu treino</span>
        <h2>{hasCustom ? `Treino de ${student.name}` : `${base.name}: ${base.focus}`}</h2>
        <p className="muted">
          {hasCustom
            ? `${customDays.length} ${customDays.length === 1 ? 'treino' : 'treinos'} · ${totalExercises} exercícios`
            : `${base.exercises.length} exercícios · ${base.minutes} min`}
        </p>
        <button className="btn" onClick={() => goTo('treinos')}>Ver treino</button>
      </section>

      <section className="card">
        <span className="tag">Avaliação física</span>
        {a.done ? (
          <p className="assess">Concluída. Seu treino foi montado para o objetivo: <b>{student.goal}</b>.</p>
        ) : (
          <p className="assess">Agendada para <b>{formatDate(a.date)}</b> às <b>{a.time}</b>. Seu treino será ajustado depois dela.</p>
        )}
      </section>

      <section className="card">
        <div className="row">
          <h3>Frequência da semana</h3>
          <span className="muted">{done}/7 dias</span>
        </div>
        <div className="week">
          {weekLabels.map((label, i) => (
            <div key={i} className={weekDone[i] ? 'day done' : 'day'}>{label}</div>
          ))}
        </div>
      </section>

      <section className="stats">
        <div className="card stat"><strong>{studentStreak}</strong><span>dias seguidos</span></div>
        <div className="card stat"><strong>{studentPlan}</strong><span>seu plano</span></div>
      </section>
    </>
  )
}

function MoreMenu({ goTo }: { goTo: (tab: string) => void }) {
  return (
    <>
      <h1 className="title">Mais</h1>
      {moreItems.map((item) => (
        <button key={item.id} className="card more-item" onClick={() => goTo(item.id)}>
          <div className="more-icon">{item.icon}</div>
          <div className="more-text">
            <h3>{item.label}</h3>
            <span className="muted">{item.text}</span>
          </div>
          <span className="more-arrow">›</span>
        </button>
      ))}
    </>
  )
}

function StudentClasses({ classes, setClasses }: { classes: ClassItem[]; setClasses: Setter<ClassItem[]> }) {
  const toggle = (id: number) =>
    setClasses((list) =>
      list.map((c) => {
        if (c.id !== id) return c
        const mine = c.booked.includes(currentStudentId)
        if (mine) return { ...c, booked: c.booked.filter((b) => b !== currentStudentId) }
        if (c.booked.length >= c.capacity) return c
        return { ...c, booked: [...c.booked, currentStudentId] }
      }),
    )

  return (
    <>
      <h1 className="title">Aulas</h1>
      <p className="muted intro">Reserve seu lugar nas aulas da {gymName}.</p>
      {classes.length === 0 && <p className="muted">Nenhuma aula cadastrada.</p>}
      {classes.map((c) => {
        const mine = c.booked.includes(currentStudentId)
        const full = c.booked.length >= c.capacity
        return (
          <section key={c.id} className="card benefit">
            <div className="badge time">{c.time}</div>
            <div className="benefit-info">
              <h3>{c.title}</h3>
              <span className="muted">{c.day} · {c.capacity - c.booked.length} vagas</span>
            </div>
            {mine ? (
              <button className="btn small ghost" onClick={() => toggle(c.id)}>Cancelar</button>
            ) : (
              <button className="btn small" disabled={full} onClick={() => toggle(c.id)}>{full ? 'Lotada' : 'Reservar'}</button>
            )}
          </section>
        )
      })}
    </>
  )
}

function Profile({ student, accent, setAccent }: { student: Student; accent: string; setAccent: (c: string) => void }) {
  return (
    <>
      <h1 className="title">Perfil</h1>

      <section className="card profile">
        <div className="avatar">{student.name[0]}</div>
        <div>
          <h3>{student.name}</h3>
          <span className="muted">Plano {studentPlan} · {student.goal}</span>
        </div>
      </section>

      <section className="card">
        <h3>Cor do aplicativo</h3>
        <p className="muted intro-small">Escolha a cor que combina com você.</p>
        <div className="swatches">
          {accentOptions.map((c) => (
            <button
              key={c}
              className={accent === c ? 'swatch selected' : 'swatch'}
              style={{ background: c }}
              onClick={() => setAccent(c)}
              aria-label={`Usar a cor ${c}`}
            />
          ))}
        </div>
        <label className="custom-color">
          <span className="muted">Outra cor</span>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} />
        </label>
      </section>

      <section className="card">
        <h3>Meus dados</h3>
        <ul className="exercises">
          <li><span>Peso</span><b>{student.weight} kg</b></li>
          <li><span>Altura</span><b>{student.height} cm</b></li>
          <li><span>Objetivo</span><b>{student.goal}</b></li>
        </ul>
      </section>
    </>
  )
}

/* ============ ÁREA DO DONO ============ */

function OwnerDashboard({
  students,
  classes,
  partners,
  plans,
  goTo,
}: {
  students: Student[]
  classes: ClassItem[]
  partners: Partner[]
  plans: Plan[]
  goTo: (tab: string) => void
}) {
  const pending = students.filter((s) => !s.assessment.done)
  const redeemed = partners.reduce((sum, p) => sum + p.redeemed, 0)
  const interested = plans.reduce((sum, p) => sum + p.requests, 0)

  return (
    <>
      <span className="tag">Visão do dono</span>
      <h1 className="title">Painel da academia</h1>

      <section className="stats three">
        <div className="card stat"><strong>{gymStats.activeStudents}</strong><span>alunos ativos</span></div>
        <div className="card stat"><strong>{redeemed}</strong><span>resgates</span></div>
        <div className="card stat"><strong>{interested}</strong><span>interessados em planos</span></div>
      </section>

      <section className="card highlight">
        <span className="tag">Avaliações pendentes</span>
        <h2>{pending.length} alunos aguardando</h2>
        <p className="muted">Faça a avaliação física e defina o treino de cada um.</p>
        <button className="btn" onClick={() => goTo('alunos')}>Ver alunos</button>
      </section>

      <p className="muted note">{classes.length} aulas na semana. Dados, treinos, aulas e descontos ficam com a academia, sem intermediários.</p>
    </>
  )
}

function OwnerAgenda({
  classes,
  setClasses,
  students,
}: {
  classes: ClassItem[]
  setClasses: Setter<ClassItem[]>
  students: Student[]
}) {
  const [title, setTitle] = useState('')
  const [day, setDay] = useState(classDays[0])
  const [time, setTime] = useState('18:00')
  const [capacity, setCapacity] = useState(12)

  const addClass = () => {
    if (!title.trim() || !time || capacity < 1) return
    setClasses((list) => [...list, { id: Date.now(), title: title.trim(), day, time, capacity, booked: [] }])
    setTitle('')
  }

  const removeClass = (id: number) => setClasses((list) => list.filter((c) => c.id !== id))

  const pending = students
    .filter((s) => !s.assessment.done)
    .sort((a, b) => a.assessment.date.localeCompare(b.assessment.date))

  return (
    <>
      <h1 className="title">Agenda</h1>

      <section className="card">
        <h3>Nova aula</h3>
        <div className="form">
          <div className="chips">
            {classPresets.map((p) => (
              <button key={p} className={title === p ? 'chip active' : 'chip'} onClick={() => setTitle(p)}>
                {p}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Nome da aula</span>
            <input type="text" placeholder="Ou digite outra aula" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Dia</span>
              <select value={day} onChange={(e) => setDay(e.target.value)}>
                {classDays.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Horário</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>Vagas</span>
            <input type="number" min={1} max={60} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
          </label>
          <button className="btn" onClick={addClass}>Adicionar aula</button>
        </div>
      </section>

      <h3 className="section-title">Aulas da semana</h3>
      {classes.length === 0 && <p className="muted">Nenhuma aula cadastrada.</p>}
      {classes.map((c) => (
        <section key={c.id} className="card benefit">
          <div className="badge time">{c.time}</div>
          <div className="benefit-info">
            <h3>{c.title}</h3>
            <span className="muted">{c.day} · {c.booked.length}/{c.capacity} reservas</span>
          </div>
          <button className="btn small ghost" onClick={() => removeClass(c.id)}>Remover</button>
        </section>
      ))}

      <h3 className="section-title">Avaliações agendadas</h3>
      {pending.length === 0 && <p className="muted">Nenhuma avaliação pendente.</p>}
      {pending.map((s) => (
        <section key={s.id} className="card row">
          <div>
            <h3>{s.name}</h3>
            <span className="muted">{s.goal}</span>
          </div>
          <b className="when">{formatDate(s.assessment.date)} · {s.assessment.time}</b>
        </section>
      ))}
    </>
  )
}

/* ============ APLICATIVO ============ */

function App() {
  const [mode, setMode] = useState<Mode>('aluno')
  const [studentTab, setStudentTab] = useState('inicio')
  const [ownerTab, setOwnerTab] = useState('painel')
  const [accent, setAccentState] = useState(loadAccent)
  const [partners, setPartners] = useState<Partner[]>(initialPartners)
  const [students, setStudents] = useState<Student[]>(initialStudents)
  const [classes, setClasses] = useState<ClassItem[]>(initialClasses)
  const [gymInfo, setGymInfo] = useState<GymInfo>(initialGymInfo)
  const [promos, setPromos] = useState<Promo[]>(initialPromos)
  const [plans, setPlans] = useState<Plan[]>(initialPlans)
  const [agreements, setAgreements] = useState<Agreement[]>(initialAgreements)

  const me = students.find((s) => s.id === currentStudentId)!

  const setAccent = (color: string) => {
    setAccentState(color)
    try {
      localStorage.setItem('sportlife-accent', color)
    } catch {
      // sem armazenamento disponível
    }
  }

  const inMore = moreScreens.includes(studentTab)
  const tabs = mode === 'aluno' ? studentTabs : ownerTabs
  const activeTab = mode === 'aluno' ? (inMore ? 'mais' : studentTab) : ownerTab
  const goTo = mode === 'aluno' ? setStudentTab : setOwnerTab

  return (
    <div className="stage">
      <div className="phone" style={{ '--orange': accent } as CSSProperties}>
        <header className="topbar">
          <div className="brand">SPORT<span> LIFE</span></div>
          <span className="demo-badge">DEMO</span>
        </header>

        <div className="modes">
          <button className={mode === 'aluno' ? 'mode active' : 'mode'} onClick={() => setMode('aluno')}>Aluno</button>
          <button className={mode === 'dono' ? 'mode active' : 'mode'} onClick={() => setMode('dono')}>Dono</button>
        </div>

        <main className="screen">
          {mode === 'aluno' && inMore && (
            <button className="back" onClick={() => setStudentTab('mais')}>← Mais</button>
          )}

          {mode === 'aluno' && studentTab === 'inicio' && <StudentHome student={me} goTo={setStudentTab} />}
          {mode === 'aluno' && studentTab === 'treinos' && <StudentWorkouts student={me} />}
          {mode === 'aluno' && studentTab === 'aulas' && <StudentClasses classes={classes} setClasses={setClasses} />}
          {mode === 'aluno' && studentTab === 'clube' && (
            <StudentClub
              partners={partners}
              setPartners={setPartners}
              plans={plans}
              setPlans={setPlans}
              agreements={agreements}
            />
          )}
          {mode === 'aluno' && studentTab === 'mais' && <MoreMenu goTo={setStudentTab} />}
          {mode === 'aluno' && studentTab === 'promocoes' && <StudentPromos promos={promos} />}
          {mode === 'aluno' && studentTab === 'quemsomos' && <StudentAbout info={gymInfo} />}
          {mode === 'aluno' && studentTab === 'contato' && <StudentContact info={gymInfo} />}
          {mode === 'aluno' && studentTab === 'perfil' && <Profile student={me} accent={accent} setAccent={setAccent} />}

          {mode === 'dono' && ownerTab === 'painel' && (
            <OwnerDashboard students={students} classes={classes} partners={partners} plans={plans} goTo={setOwnerTab} />
          )}
          {mode === 'dono' && ownerTab === 'alunos' && <OwnerStudents students={students} setStudents={setStudents} />}
          {mode === 'dono' && ownerTab === 'agenda' && (
            <OwnerAgenda classes={classes} setClasses={setClasses} students={students} />
          )}
          {mode === 'dono' && ownerTab === 'clube' && (
            <OwnerClub
              promos={promos}
              setPromos={setPromos}
              partners={partners}
              setPartners={setPartners}
              plans={plans}
              setPlans={setPlans}
              agreements={agreements}
              setAgreements={setAgreements}
            />
          )}
          {mode === 'dono' && ownerTab === 'academia' && <OwnerGymEditor info={gymInfo} setInfo={setGymInfo} />}

          <p className="credit">Desenvolvido por Tinta Labs</p>
        </main>

        <nav className="tabbar" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map((t) => (
            <button key={t.id} className={activeTab === t.id ? 'tab active' : 'tab'} onClick={() => goTo(t.id)}>
              <span className="tab-icon">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

export default App