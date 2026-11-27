// DADOS DE DEMONSTRAÇÃO - serão substituídos pelo banco de dados real da academia.

export type Exercise = { name: string; sets: string }
export type WorkoutDay = { id: number; focus: string; exercises: Exercise[] }

export type Workout = {
  id: number
  name: string
  focus: string
  minutes: number
  exercises: Exercise[]
}

export type Partner = {
  id: number
  name: string
  category: string
  discount: number
  code: string
  active: boolean
  redeemed: number
}

export type Assessment = { date: string; time: string; done: boolean }

export type Student = {
  id: number
  name: string
  goal: string
  weight: number
  height: number
  workoutId: number
  assessment: Assessment
  days?: WorkoutDay[]
}

export type ClassItem = {
  id: number
  title: string
  day: string
  time: string
  capacity: number
  booked: number[]
}

export const gymName = 'Sport Life'

// Aluno que está "logado" no demo
export const currentStudentId = 1
export const studentPlan = 'Premium'
export const studentStreak = 12

export const weekLabels = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
export const weekDone = [true, true, false, true, true, false, false]

export const gymStats = { activeStudents: 248 }

export const goals = ['Hipertrofia', 'Emagrecimento', 'Condicionamento', 'Saúde e bem-estar']

export const classDays = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export const accentOptions = ['#ff6a00', '#e3262e', '#2ea8ff', '#22c55e', '#a855f7', '#ec4899']

export const classPresets = ['Boxe', 'Pilates', 'Jump', 'Fit Dance', 'Funcional', 'Spinning']

export const workouts: Workout[] = [
  {
    id: 1,
    name: 'Treino A',
    focus: 'Peito e tríceps',
    minutes: 55,
    exercises: [
      { name: 'Supino reto', sets: '4 x 10' },
      { name: 'Supino inclinado', sets: '3 x 12' },
      { name: 'Crucifixo', sets: '3 x 12' },
      { name: 'Tríceps na polia', sets: '4 x 12' },
    ],
  },
  {
    id: 2,
    name: 'Treino B',
    focus: 'Costas e bíceps',
    minutes: 50,
    exercises: [
      { name: 'Puxada frontal', sets: '4 x 10' },
      { name: 'Remada curvada', sets: '3 x 12' },
      { name: 'Rosca direta', sets: '4 x 10' },
    ],
  },
  {
    id: 3,
    name: 'Treino C',
    focus: 'Pernas',
    minutes: 60,
    exercises: [
      { name: 'Agachamento livre', sets: '4 x 8' },
      { name: 'Leg press', sets: '4 x 12' },
      { name: 'Cadeira extensora', sets: '3 x 15' },
      { name: 'Panturrilha em pé', sets: '4 x 15' },
    ],
  },
  {
    id: 4,
    name: 'Treino D',
    focus: 'Ombros e abdômen',
    minutes: 45,
    exercises: [
      { name: 'Desenvolvimento com halteres', sets: '4 x 10' },
      { name: 'Elevação lateral', sets: '3 x 12' },
      { name: 'Elevação frontal', sets: '3 x 12' },
      { name: 'Abdominal infra', sets: '4 x 15' },
      { name: 'Prancha', sets: '3 x 40s' },
    ],
  },
]

export const initialStudents: Student[] = [
  {
    id: 1,
    name: 'Carlos',
    goal: 'Hipertrofia',
    weight: 78,
    height: 178,
    workoutId: 1,
    assessment: { date: '2026-11-10', time: '09:00', done: true },
  },
  {
    id: 2,
    name: 'Marina',
    goal: 'Emagrecimento',
    weight: 66,
    height: 165,
    workoutId: 3,
    assessment: { date: '2026-11-24', time: '18:00', done: false },
  },
  {
    id: 3,
    name: 'Rafael',
    goal: 'Condicionamento',
    weight: 82,
    height: 181,
    workoutId: 2,
    assessment: { date: '2026-11-25', time: '07:30', done: false },
  },
  {
    id: 4,
    name: 'Juliana',
    goal: 'Saúde e bem-estar',
    weight: 59,
    height: 160,
    workoutId: 4,
    assessment: { date: '2026-11-12', time: '19:00', done: true },
  },
]

export const initialClasses: ClassItem[] = [
  { id: 1, title: 'Funcional', day: 'Segunda', time: '07:00', capacity: 12, booked: [2, 3, 4] },
  { id: 2, title: 'Spinning', day: 'Terça', time: '18:30', capacity: 10, booked: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { id: 3, title: 'Pilates', day: 'Quarta', time: '19:00', capacity: 8, booked: [] },
  { id: 4, title: 'Boxe', day: 'Quinta', time: '20:00', capacity: 12, booked: [3] },
  { id: 5, title: 'Jump', day: 'Sexta', time: '18:00', capacity: 15, booked: [2] },
  { id: 6, title: 'Fit Dance', day: 'Sábado', time: '09:00', capacity: 20, booked: [] },
]

export const initialPartners: Partner[] = [
  { id: 1, name: 'Suplementos Max', category: 'Suplementos', discount: 15, code: 'SPORT15', active: true, redeemed: 34 },
  { id: 2, name: 'Fit Wear', category: 'Roupas esportivas', discount: 20, code: 'FITSL20', active: true, redeemed: 21 },
  { id: 3, name: 'Nutri Vida', category: 'Nutrição', discount: 10, code: 'NUTRI10', active: true, redeemed: 12 },
  { id: 4, name: 'Café Proteico', category: 'Alimentação', discount: 10, code: 'CAFE10', active: false, redeemed: 0 },
]