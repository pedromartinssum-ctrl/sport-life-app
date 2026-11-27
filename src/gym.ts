// DADOS DE DEMONSTRAÇÃO - textos, contatos e promoções de exemplo.

export type GymInfo = {
  about: string
  whatWeDo: string
  modalities: string // separadas por vírgula
  hours: string // uma linha por horário
  whatsapp: string
  instagram: string
  phone: string
  address: string
}

export type Promo = {
  id: number
  title: string
  description: string
  validUntil: string // AAAA-MM-DD
  active: boolean
}

export const initialGymInfo: GymInfo = {
  about:
    'A Sport Life nasceu da vontade de cuidar de pessoas. Começamos pequenos, com poucos alunos e muita dedicação, e hoje somos uma comunidade que treina junto, evolui junto e comemora cada conquista.',
  whatWeDo:
    'Oferecemos musculação com acompanhamento, aulas coletivas, avaliação física e treinos montados para o objetivo de cada aluno.',
  modalities: 'Musculação, Boxe, Pilates, Jump, Fit Dance, Funcional, Spinning',
  hours: 'Segunda a sexta: 06:00 às 22:00\nSábado: 08:00 às 14:00\nDomingo e feriados: fechado',
  whatsapp: '(11) 99999-0000',
  instagram: '@sportlife.exemplo',
  phone: '(11) 4000-0000',
  address: 'Rua Exemplo, 123 - São Bernardo do Campo - SP',
}

export const initialPromos: Promo[] = [
  {
    id: 1,
    title: 'Traga um amigo',
    description: 'Indique um amigo e vocês dois ganham uma semana grátis de treino.',
    validUntil: '2026-12-31',
    active: true,
  },
  {
    id: 2,
    title: 'Black Friday Sport Life',
    description: 'Planos anuais com 30% de desconto. Procure o caixa para aproveitar.',
    validUntil: '2026-11-30',
    active: true,
  },
  {
    id: 3,
    title: 'Aula experimental de Boxe',
    description: 'Primeira aula de Boxe grátis para alunos da musculação.',
    validUntil: '2026-11-01',
    active: true,
  },
]

export const onlyDigits = (value: string) => value.replace(/\D/g, '')

const todayISO = () => {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export const isExpired = (iso: string) => iso !== '' && iso < todayISO()

export const formatDateBR = (iso: string) => (iso ? iso.split('-').reverse().join('/') : 'sem prazo')