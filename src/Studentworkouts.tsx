import { useEffect, useState } from 'react'
import { gymName, workouts } from './data'
import type { Exercise, Student, Workout } from './data'
import './workout.css'

type SetRow = { kg: number; reps: number; done: boolean }
type Summary = { workout: Workout; minutes: number; totalKg: number; exercisesDone: number; setsDone: number }

const restOptions = [30, 60, 90]

// Lê "4 x 10" (séries x repetições). "3 x 40s" é exercício por tempo (segundos).
const parseSets = (sets: string) => {
  const m = sets.match(/^(\d+)\s*x\s*(\d+)(s?)$/)
  if (!m) return { series: 3, reps: 10, timed: false }
  return { series: Number(m[1]), reps: Number(m[2]), timed: m[3] === 's' }
}

const defaultRows = (e: Exercise): SetRow[] => {
  const { series, reps } = parseSets(e.sets)
  return Array.from({ length: series }, () => ({ kg: 0, reps, done: false }))
}

const rowsKey = (workoutId: number, name: string) => `${workoutId}-${name}`

const formatClock = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function StudentWorkouts({ student }: { student: Student }) {
  const [openId, setOpenId] = useState<number | null>(null)
  const [rows, setRows] = useState<Record<string, SetRow[]>>({})
  const [session, setSession] = useState<{ workoutId: number; startedAt: number } | null>(null)
  const [now, setNow] = useState(Date.now())
  const [restSeconds, setRestSeconds] = useState(60)
  const [restLeft, setRestLeft] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)

  // Treinos montados pelo dono (A, B, C...). Se não houver, valem os treinos base.
  const customWorkouts: Workout[] = (student.days ?? [])
    .map((d, i) => ({
      id: d.id,
      name: `Treino ${String.fromCharCode(65 + i)}`,
      focus: d.focus.trim() || student.goal,
      minutes: Math.max(20, d.exercises.length * 10),
      exercises: d.exercises,
    }))
    .filter((w) => w.exercises.length > 0)

  const hasCustom = customWorkouts.length > 0
  const list: Workout[] = hasCustom ? customWorkouts : workouts
  const isMine = (id: number) => (hasCustom ? true : id === student.workoutId)

  // Cronômetro do treino
  useEffect(() => {
    if (!session) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [session])

  // Contagem regressiva do descanso
  useEffect(() => {
    if (restLeft <= 0) return
    const timer = setTimeout(() => {
      setRestLeft(restLeft - 1)
      if (restLeft - 1 === 0 && 'vibrate' in navigator) navigator.vibrate([200, 100, 200])
    }, 1000)
    return () => clearTimeout(timer)
  }, [restLeft])

  const getRows = (w: Workout, e: Exercise) => rows[rowsKey(w.id, e.name)] ?? defaultRows(e)

  const changeRows = (w: Workout, e: Exercise, change: (current: SetRow[]) => SetRow[]) =>
    setRows((prev) => {
      const k = rowsKey(w.id, e.name)
      return { ...prev, [k]: change(prev[k] ?? defaultRows(e)) }
    })

  const updateRow = (w: Workout, e: Exercise, index: number, changes: Partial<SetRow>) => {
    changeRows(w, e, (current) => current.map((r, i) => (i === index ? { ...r, ...changes } : r)))
    if (changes.done === true) setRestLeft(restSeconds)
    if (changes.done === false) setRestLeft(0)
  }

  const addSet = (w: Workout, e: Exercise) =>
    changeRows(w, e, (current) => {
      const last = current[current.length - 1]
      return [...current, { kg: last?.kg ?? 0, reps: last?.reps ?? 10, done: false }]
    })

  const removeSet = (w: Workout, e: Exercise) =>
    changeRows(w, e, (current) => (current.length > 1 ? current.slice(0, -1) : current))

  const startWorkout = (w: Workout) => {
    setSummary(null)
    setRestLeft(0)
    setNow(Date.now())
    setSession({ workoutId: w.id, startedAt: Date.now() })
    setOpenId(w.id)
  }

  const finishWorkout = (w: Workout) => {
    if (!session) return
    const seconds = Math.floor((Date.now() - session.startedAt) / 1000)
    let totalKg = 0
    let exercisesDone = 0
    let setsDone = 0
    w.exercises.forEach((e) => {
      const { timed } = parseSets(e.sets)
      const done = getRows(w, e).filter((r) => r.done)
      if (done.length > 0) exercisesDone += 1
      setsDone += done.length
      if (!timed) totalKg += done.reduce((sum, r) => sum + r.kg * r.reps, 0)
    })
    setSummary({ workout: w, minutes: Math.max(1, Math.round(seconds / 60)), totalKg, exercisesDone, setsDone })
    setSession(null)
    setRestLeft(0)
  }

  if (summary) {
    const { workout, minutes, totalKg, exercisesDone, setsDone } = summary
    return (
      <>
        <h1 className="title">Treino finalizado</h1>
        <section className="summary-card">
          <div className="summary-time">{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
          <div className="summary-stats">
            <div><strong>{exercisesDone}</strong><small>exercícios</small></div>
            <div><strong>{totalKg.toLocaleString('pt-BR')} kg</strong><small>peso total</small></div>
            <div><strong>{minutes} min</strong><small>tempo total</small></div>
          </div>
          <div className="summary-muscles">{workout.name} · {workout.focus} · {setsDone} séries</div>
          <div className="summary-foot">
            <b>{gymName}</b>
            <span>Feito com ♥ por Tinta Labs</span>
          </div>
        </section>
        <p className="muted note">Em breve: salvar a imagem e compartilhar no WhatsApp e no Instagram.</p>
        <button className="btn" onClick={() => setSummary(null)}>Voltar aos treinos</button>
      </>
    )
  }

  return (
    <>
      <h1 className="title">Meus treinos</h1>

      {restLeft > 0 && (
        <div className="rest-bar">
          <span>Descanso</span>
          <b>{formatClock(restLeft)}</b>
          <button onClick={() => setRestLeft(0)}>Pular</button>
        </div>
      )}

      {list.map((w) => {
        const running = session?.workoutId === w.id
        const elapsed = running ? Math.floor((now - session.startedAt) / 1000) : 0
        return (
          <section key={w.id} className="card">
            <button className="accordion" onClick={() => setOpenId(openId === w.id ? null : w.id)}>
              <div>
                <h3>
                  {w.name}
                  {isMine(w.id) && <span className="pill">Seu treino</span>}
                </h3>
                <span className="muted">{w.focus} · {w.minutes} min</span>
              </div>
              <span className="chevron">{openId === w.id ? '−' : '+'}</span>
            </button>

            {openId === w.id && (
              <>
                {running && <span className="timer">⏱ {formatClock(elapsed)}</span>}

                {running && (
                  <div className="rest-config">
                    <span className="muted">Descanso entre as séries</span>
                    <div className="rest-options">
                      {restOptions.map((s) => (
                        <button key={s} className={restSeconds === s ? 'chip active' : 'chip'} onClick={() => setRestSeconds(s)}>
                          {s}s
                        </button>
                      ))}
                      <input
                        type="number"
                        min={5}
                        max={600}
                        value={restSeconds}
                        onChange={(ev) => setRestSeconds(Math.max(5, Number(ev.target.value)))}
                        aria-label="Descanso em segundos"
                      />
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 14 }}>
                  {w.exercises.map((e, exIndex) => {
                    const { timed } = parseSets(e.sets)
                    const current = getRows(w, e)
                    return (
                      <div key={`${e.name}-${exIndex}`} className="exercise-block">
                        <div className="exercise-head">
                          <h4>{e.name}</h4>
                          <b>{e.sets}</b>
                        </div>
                        <div className="set-head">
                          <span>Série</span>
                          <span>Carga (kg)</span>
                          <span>{timed ? 'Segundos' : 'Reps'}</span>
                          <span />
                        </div>
                        {current.map((r, i) => (
                          <div key={i} className={r.done ? 'set-row done' : 'set-row'}>
                            <span className="set-label">{i + 1}ª</span>
                            {timed ? (
                              <span>—</span>
                            ) : (
                              <input
                                type="number"
                                min={0}
                                max={500}
                                placeholder="0"
                                value={r.kg || ''}
                                onChange={(ev) => updateRow(w, e, i, { kg: Number(ev.target.value) })}
                              />
                            )}
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={r.reps}
                              onChange={(ev) => updateRow(w, e, i, { reps: Number(ev.target.value) })}
                            />
                            <button
                              className={r.done ? 'set-check on' : 'set-check'}
                              onClick={() => updateRow(w, e, i, { done: !r.done })}
                              aria-label={r.done ? 'Desmarcar série' : 'Marcar série como feita'}
                            >
                              ✓
                            </button>
                          </div>
                        ))}
                        <div className="set-actions">
                          <button onClick={() => addSet(w, e)}>+ Série</button>
                          <button onClick={() => removeSet(w, e)}>− Série</button>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="workout-actions">
                  {running ? (
                    <button className="btn" onClick={() => finishWorkout(w)}>Finalizar treino</button>
                  ) : (
                    <button className="btn" disabled={session !== null} onClick={() => startWorkout(w)}>
                      {session !== null ? 'Outro treino em andamento' : 'Iniciar treino'}
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        )
      })}
    </>
  )
}