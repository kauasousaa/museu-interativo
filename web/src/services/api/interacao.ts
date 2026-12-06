export type TipoEvento =
  | 'SESSAO_INICIADA'
  | 'PERSONAGEM_SALVO'
  | 'PERIODO_ACESSADO'
  | 'EIXO_ACESSADO'
  | 'CONTEUDO_ABERTO'
  | 'FASE_INICIADA'
  | 'FASE_CONCLUIDA'
  | 'PORTAL_ATRAVESSADO'
  | 'DESAFIO_RESPONDIDO'

export type EventoVisita = {
  tipoEvento: TipoEvento
  tela: string
  detalhe?: string
  resposta?: string
  acertou?: boolean
  pontos?: number
}

export type InteracaoRegistrada = {
  id: number
  ocorridoEm: string
  tipoEvento: TipoEvento
  eixo: string
  tela: string
  detalhe: string | null
  resposta: string | null
  acertou: boolean | null
  pontos: number | null
}

export type ProgressoVisita = {
  fasesConcluidas: string[]
  moedasGanhas: number
  jornadaCompleta: boolean
}

type ErroApi = {
  mensagem?: string
}

async function enviar(caminho: string, init?: RequestInit) {
  let resposta: Response
  try {
    resposta = await fetch(caminho, init)
  } catch {
    throw new Error('Não foi possível falar com o servidor. Verifique se a API está no ar.')
  }
  const corpo = (await resposta.json().catch(() => null)) as (ErroApi & Record<string, unknown>) | null
  if (!resposta.ok) {
    throw new Error(corpo?.mensagem ?? 'Não foi possível registrar a visita.')
  }
  return corpo
}

export async function registrarInteracao(codigo: string, evento: EventoVisita) {
  await enviar(`/api/sessoes/${codigo}/interacoes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(evento),
  })
}

export async function buscarProgresso(codigo: string): Promise<ProgressoVisita> {
  const corpo = await enviar(`/api/sessoes/${codigo}/progresso`)
  const fases = Array.isArray(corpo?.fasesConcluidas)
    ? corpo.fasesConcluidas.filter((item): item is string => typeof item === 'string')
    : []
  return {
    fasesConcluidas: fases,
    moedasGanhas: typeof corpo?.moedasGanhas === 'number' ? corpo.moedasGanhas : fases.length,
    jornadaCompleta: Boolean(corpo?.jornadaCompleta),
  }
}
