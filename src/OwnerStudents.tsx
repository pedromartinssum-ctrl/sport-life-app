import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { goals, workouts } from './data'
import type { Exercise, Student, WorkoutDay } from './data'
import './owner.css'

type Setter<T> = Dispatch<SetStateAction<T>>

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const dayName = (index: number) => `Treino ${letters[index] ?? index + 1}`

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const formatDate = (iso: string) => (iso ? iso.split('-').reverse().join('/') : 'a definir')

/* ============ EDITOR DE UM TREINO (A, B, C...) ============ */

function DayEditor({
  day,
  index,
  onChange,
  onRemove,
}: {
  day: WorkoutDay
  index: number
  onChange: (day: WorkoutDay) => void
  onRemove: () => void
}) {
  const [name, setName] = useState('')
  const [sets, setSets] = useState('3 x 12')

  const addExercise = () => {
    if (!name.trim()) return
    onChange({ ...day, exercises: [...day.exercises, { name: name.trim(), sets: sets.trim() || '3 x 12' }] })
    setName('')
    setSets('3 x 12')
  }

  const updateExercise = (i: number, changes: Partial<Exercise>) =>
    onChange({ ...day, exercises: day.exercises.map((e, idx) => (idx === i ? { ...e, ...changes } : e)) })

  const removeExercise = (i: number) =>
    onChange({ ...day, exercises: day.exercises.filter((_, idx) => idx !== i) })

  return (
    <section className="card day-card">
      <div className="day-head">
        <h3>{dayName(index)}</h3>
        <button className="btn small ghost" onClick={onRemove}>Remover treino</button>
      </div>

      <div className="form">
        <label className="field">
          <span>Foco do treino</span>
          <input
            type="text"
            placeholder="Ex.: Costas e tríceps"
            value={day.focus}
            onChange={(e) => onChange({ ...day, focus: e.target.value })}
          />
        </label>

        <div className="field">
          <span>Exercícios ({day.exercises.length})</span>
          {day.exercises.length === 0 && <span className="muted">Nenhum exercício ainda. Adicione abaixo.</span>}
          {day.exercises.map((e, i) => (
            <div key={i} className="ex-edit-row">
              <input
                type="text"
                value={e.name}
                onChange={(ev) => updateExercise(i, { name: ev.target.value })}
                aria-label="Nome do exercício"
              />
              <input
                type="text"
                value={e.sets}
                onChange={(ev) => updateExercise(i, { sets: ev.target.value })}
                aria-label="Séries e repetições"
              />
              <button className="x" onClick={() => removeExercise(i)} aria-label="Remover exercício">✕</button>
            </div>
          ))}
        </div>

        <div className="field">
          <span>Novo exercício (nome e séries x repetições)</span>
          <div className="ex-edit-row">
            <input
              type="text"
              placeholder="Ex.: Remada baixa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addExercise()
              }}
            />
            <input type="text" value={sets} onChange={(e) => setSets(e.target.value)} />
            <span />
          </div>
        </div>

        <button className="btn small" onClick={addExercise}>+ Adicionar exercício</button>
      </div>
    </section>
  )
}

/* ============ PÁGINA DO ALUNO ============ */

function StudentPage({
  student,
  update,
  onBack,
}: {
  student: Student
  update: (changes: Partial<Student>) => void
  onBack: () => void
}) {
  const days = student.days ?? []
  const a = student.assessment

  const updateAssessment = (changes: Partial<Student['assessment']>) =>
    update({ assessment: { ...a, ...changes } })

  const setDays = (next: WorkoutDay[]) => update({ days: next })

  const addEmptyDay = () => setDays([...days, { id: Date.now(), focus: '', exercises: [] }])

  const copyBase = (workoutId: number) => {
    const base = workouts.find((w) => w.id === workoutId)
    if (!base) return
    setDays([...days, { id: Date.now(), focus: base.focus, exercises: base.exercises.map((e) => ({ ...e })) }])
  }

  return (
    <>
      <button className="back" onClick={onBack}>← Alunos</button>

      <section className="card profile">
        <div className="avatar">{student.name[0]?.toUpperCase()}</div>
        <div>
          <h3>{student.name}</h3>
          <span className="muted">{student.goal} · {days.length} {days.length === 1 ? 'treino' : 'treinos'}</span>
        </div>
      </section>

      <section className="card">
        <h3>Dados do aluno</h3>
        <div className="form">
          <label className="field">
            <span>Nome</span>
            <input type="text" value={student.name} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Peso (kg)</span>
              <input type="number" min={30} max={250} value={student.weight} onChange={(e) => update({ weight: Number(e.target.value) })} />
            </label>
            <label className="field">
              <span>Altura (cm)</span>
              <input type="number" min={100} max={230} value={student.height} onChange={(e) => update({ height: Number(e.target.value) })} />
            </label>
          </div>
          <label className="field">
            <span>Objetivo</span>
            <select value={student.goal} onChange={(e) => update({ goal: e.target.value })}>
              {goals.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="card">
        <h3>Avaliação física</h3>
        <div className="form">
          <div className="field-row">
            <label className="field">
              <span>Data</span>
              <input type="date" value={a.date} onChange={(e) => updateAssessment({ date: e.target.value })} />
            </label>
            <label className="field">
              <span>Horário</span>
              <input type="time" value={a.time} onChange={(e) => updateAssessment({ time: e.target.value })} />
            </label>
          </div>
          <div className="row check-row">
            <span>Avaliação concluída {a.date && <span className="muted">({formatDate(a.date)})</span>}</span>
            <button
              className={a.done ? 'switch on' : 'switch'}
              onClick={() => updateAssessment({ done: !a.done })}
              aria-label="Marcar avaliação como concluída"
            >
              <span />
            </button>
          </div>
        </div>
      </section>

      <h3 className="section-title">Treinos do aluno</h3>
      {days.length === 0 && (
        <p className="muted">Nenhum treino montado. Crie um abaixo ou copie um treino base. Enquanto isso, o aluno vê os treinos base.</p>
      )}

      {days.map((d, i) => (
        <DayEditor
          key={d.id}
          day={d}
          index={i}
          onChange={(next) => setDays(days.map((x) => (x.id === d.id ? next : x)))}
          onRemove={() => setDays(days.filter((x) => x.id !== d.id))}
        />
      ))}

      <section className="card">
        <h3>Adicionar treino</h3>
        <div className="form">
          <button className="btn small" onClick={addEmptyDay}>+ Novo treino vazio ({dayName(days.length)})</button>
          <span className="muted">Ou copie um treino base e depois edite:</span>
          <div className="chips">
            {workouts.map((w) => (
              <button key={w.id} className="chip" onClick={() => copyBase(w.id)}>
                {w.name} · {w.focus}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ============ LISTA DE ALUNOS ============ */

export default function OwnerStudents({
  students,
  setStudents,
}: {
  students: Student[]
  setStudents: Setter<Student[]>
}) {
  const [openId, setOpenId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [newName, setNewName] = useState('')

  const update = (id: number, changes: Partial<Student>) =>
    setStudents((list) => list.map((s) => (s.id === id ? { ...s, ...changes } : s)))

  const addStudent = () => {
    if (!newName.trim()) return
    const id = Date.now()
    setStudents((list) => [
      ...list,
      {
        id,
        name: newName.trim(),
        goal: goals[0],
        weight: 70,
        height: 170,
        workoutId: 1,
        assessment: { date: '', time: '09:00', done: false },
      },
    ])
    setNewName('')
    setOpenId(id)
  }

  const opened = students.find((s) => s.id === openId)

  if (opened) {
    return <StudentPage student={opened} update={(changes) => update(opened.id, changes)} onBack={() => setOpenId(null)} />
  }

  const filtered = students
    .filter((s) => normalize(s.name).toLowerCase().includes(normalize(query).toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  const groups: { letter: string; items: Student[] }[] = []
  filtered.forEach((s) => {
    const letter = (normalize(s.name).trim()[0] ?? '#').toUpperCase()
    const last = groups[groups.length - 1]
    if (last && last.letter === letter) last.items.push(s)
    else groups.push({ letter, items: [s] })
  })

  return (
    <>
      <h1 className="title">Alunos</h1>
      <p className="muted intro">{students.length} alunos. Toque em um nome para abrir a página dele.</p>

      <input
        className="search"
        type="search"
        placeholder="Buscar aluno pelo nome"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {groups.length === 0 && <p className="muted">Nenhum aluno encontrado.</p>}

      {groups.map((g) => (
        <div key={g.letter} style={{ display: 'contents' }}>
          <div className="letter-head">{g.letter}</div>
          {g.items.map((s) => (
            <button key={s.id} className="card student-row" onClick={() => setOpenId(s.id)}>
              <div className="avatar">{s.name[0]?.toUpperCase()}</div>
              <div className="benefit-info">
                <h3>{s.name}</h3>
                <span className="muted">{s.goal} · {(s.days ?? []).length} treinos montados</span>
              </div>
              <span className={s.assessment.done ? 'pill ok' : 'pill'}>{s.assessment.done ? 'Avaliado' : 'Pendente'}</span>
            </button>
          ))}
        </div>
      ))}

      <section className="card">
        <h3>Novo aluno</h3>
        <div className="form">
          <label className="field">
            <span>Nome</span>
            <input
              type="text"
              placeholder="Ex.: Ana Souza"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addStudent()
              }}
            />
          </label>
          <button className="btn" onClick={addStudent}>Cadastrar aluno</button>
        </div>
      </section>
    </>
  )
}