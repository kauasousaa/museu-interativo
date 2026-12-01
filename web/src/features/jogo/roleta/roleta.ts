export const RESULTADO = 'NÃO FOI DESSA VEZ'

export type Fatia = {
  nome: string
  cor: string
  tinta: string
}

export const FATIAS: Fatia[] = [
  { nome: RESULTADO, cor: '#2a160c', tinta: '#ffe14a' },
  { nome: 'Camiseta', cor: '#e6c36a', tinta: '#2a160c' },
  { nome: 'Chaveiro', cor: '#7dffb3', tinta: '#10281e' },
  { nome: 'Poster', cor: '#7eb6ff', tinta: '#0e1c38' },
  { nome: 'Ingresso', cor: '#c77dff', tinta: '#1a1030' },
  { nome: 'Visita', cor: '#ff8b6a', tinta: '#2a160c' },
]

const VOLTAS = 5

export function rotacaoDoGiro(giro: number) {
  if (giro <= 0) {
    return 0
  }
  const centro = 360 / FATIAS.length / 2
  return giro * VOLTAS * 360 - centro
}
