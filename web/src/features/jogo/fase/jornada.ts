import { FONTES } from './fontes'
import { PROVA_EXPANSAO, PROVA_FUNDACAO, PROVA_INTERNET, PROVA_NUVEM, PROVA_PRIMORDIOS } from './provas'

export type CodigoTela = 'PRIMORDIOS' | 'FUNDACAO' | 'EXPANSAO' | 'INTERNET' | 'ERA_DIGITAL'

export const TELA_POR_PROVA: Record<string, CodigoTela> = {
  primordios: 'PRIMORDIOS',
  fundacao: 'FUNDACAO',
  expansao: 'EXPANSAO',
  internet: 'INTERNET',
  nuvem: 'ERA_DIGITAL',
}

export function provaDaTela(tela: string) {
  const par = Object.entries(TELA_POR_PROVA).find(([, codigo]) => codigo === tela)
  return par?.[0] ?? null
}

export type CapituloJornada = {
  id: CodigoTela
  nome: string
  quando: string
  aprendeu: string
  brasil: string
  fontes: readonly string[]
}

export const JORNADA: CapituloJornada[] = [
  {
    id: 'PRIMORDIOS',
    nome: 'Primórdios',
    quando: 'até 1945',
    aprendeu: PROVA_PRIMORDIOS.acerto,
    brasil: 'No Brasil, o governo ainda usava tabuladoras de cartão. O computador não tinha chegado.',
    fontes: FONTES.PRIMORDIOS,
  },
  {
    id: 'FUNDACAO',
    nome: 'Fundação',
    quando: '1945–1969',
    aprendeu: PROVA_FUNDACAO.acerto,
    brasil: 'O UNIVAC-120 chega em 1957, o Zezinho é projetado no ITA em 1961 e o SERPRO nasce em 1964.',
    fontes: FONTES.FUNDACAO,
  },
  {
    id: 'EXPANSAO',
    nome: 'Expansão',
    quando: '1970–1989',
    aprendeu: PROVA_EXPANSAO.acerto,
    brasil: 'O Patinho Feio ganha software feito no país. A reserva de mercado e a Lei do Software tentam proteger essa indústria, e os bancos escrevem os próprios sistemas.',
    fontes: FONTES.EXPANSAO,
  },
  {
    id: 'INTERNET',
    nome: 'Internet',
    quando: '1990–2009',
    aprendeu: PROVA_INTERNET.acerto,
    brasil: 'Em 1993, na PUC-Rio, nasce Lua, linguagem brasileira usada em jogos, na Adobe e na TV digital.',
    fontes: FONTES.INTERNET,
  },
  {
    id: 'ERA_DIGITAL',
    nome: 'Era digital',
    quando: '2010–hoje',
    aprendeu: PROVA_NUVEM.acerto,
    brasil: 'A LGPD põe a privacidade no projeto do software, e o Pix mostra um sistema público usado pelo país inteiro.',
    fontes: FONTES.ERA_DIGITAL,
  },
]
