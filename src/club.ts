// DADOS DE DEMONSTRAÇÃO - planos, valores e empresas de exemplo.

export type Plan = {
  id: number
  name: string
  price: number
  perks: string // uma vantagem por linha
  active: boolean
  featured: boolean
  requests: number
}

export type Agreement = {
  id: number
  company: string
  discount: number
  members: number
  active: boolean
}

export const clubName = 'Clube Sport Life'
export const clubSlogan = 'Venha fazer parte do nosso time.'

export const partnerCategories = ['Suplementos', 'Roupas esportivas', 'Nutrição', 'Alimentação', 'Saúde', 'Outros']

export const initialPlans: Plan[] = [
  {
    id: 1,
    name: 'Básico',
    price: 99.9,
    perks: 'Musculação\nAvaliação física inicial\nAcesso ao app',
    active: true,
    featured: false,
    requests: 3,
  },
  {
    id: 2,
    name: 'Premium',
    price: 149.9,
    perks: 'Musculação e todas as aulas\nAvaliação física a cada 3 meses\nDescontos no Clube Sport Life\nAcesso ao app',
    active: true,
    featured: true,
    requests: 7,
  },
  {
    id: 3,
    name: 'Empresas',
    price: 119.9,
    perks: 'Para equipes de micro e pequenas empresas\nMesmas vantagens do Premium\nDesconto por convênio',
    active: true,
    featured: false,
    requests: 2,
  },
]

export const initialAgreements: Agreement[] = [
  { id: 1, company: 'Padaria Pão Quente', discount: 15, members: 6, active: true },
  { id: 2, company: 'Contabilidade Silva', discount: 10, members: 4, active: true },
  { id: 3, company: 'Oficina Rápida', discount: 12, members: 9, active: true },
]

export const formatPrice = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })