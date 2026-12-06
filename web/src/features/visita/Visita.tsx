import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { registrarInteracao, type EventoVisita } from '../../services/api/interacao'

const vistos = new Set<string>()

type Visita = {
  registrar: (evento: EventoVisita) => void
  verConteudo: (tela: string, detalhe: string) => void
}

const Contexto = createContext<Visita | null>(null)

export function ProvedorVisita({ codigo, children }: { codigo: string; children: ReactNode }) {
  const visita = useMemo<Visita>(() => {
    const registrar = (evento: EventoVisita) => {
      const unico = evento.tipoEvento === 'CONTEUDO_ABERTO' || evento.tipoEvento === 'EIXO_ACESSADO'
      const chave = `${codigo}|${evento.tipoEvento}|${evento.tela}|${evento.detalhe ?? ''}|${evento.resposta ?? ''}`
      if (unico && vistos.has(chave)) {
        return
      }
      if (unico) {
        vistos.add(chave)
      }
      void registrarInteracao(codigo, evento).catch(() => {
        if (unico) {
          vistos.delete(chave)
        }
      })
    }
    return {
      registrar,
      verConteudo: (tela, detalhe) => registrar({ tipoEvento: 'CONTEUDO_ABERTO', tela, detalhe }),
    }
  }, [codigo])

  return <Contexto.Provider value={visita}>{children}</Contexto.Provider>
}

export function useVisita() {
  const visita = useContext(Contexto)
  if (!visita) {
    throw new Error('A visita só existe depois do login.')
  }
  return visita
}
