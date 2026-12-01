import { useEffect, useRef, useState } from 'react'
import { TelaLogin } from './pages/login/TelaLogin'
import { TelaLobby } from './pages/lobby/TelaLobby'
import { TelaPersonagem } from './pages/personagem/TelaPersonagem'
import {
  PROVA_EXPANSAO,
  PROVA_FUNDACAO,
  PROVA_INTERNET,
  PROVA_NUVEM,
  PROVA_PRIMORDIOS,
  type Prova,
} from './features/jogo/fase/provas'
import { TelaExpansao } from './pages/fase/TelaExpansao'
import { TelaFundacao } from './pages/fase/TelaFundacao'
import { TelaInternet } from './pages/fase/TelaInternet'
import { TelaNuvem } from './pages/fase/TelaNuvem'
import { TelaPrimordios } from './pages/fase/TelaPrimordios'
import { TelaTiro } from './pages/tiro/TelaTiro'
import { gravarCarteira, lerCarteira, moedasNaMao, type Carteira } from './features/jogo/moedas/moedas'
import { TelaRoleta } from './pages/roleta/TelaRoleta'
import { buscarAparencia } from './services/api/aparencia'
import { CHAVE_SESSAO } from './constants/sessao'
import type { Aparencia } from './types/aparencia'
import type { SessaoCriada } from './types/sessao'

type Etapa =
  | 'carregando'
  | 'personagem'
  | 'lobby'
  | 'primordios'
  | 'fundacao'
  | 'expansao'
  | 'internet'
  | 'nuvem'
  | 'tiro'
  | 'roleta'

function visitaEmAndamento(etapa: Etapa) {
  return etapa !== 'carregando' && etapa !== 'personagem'
}

export default function App() {
  const [sessaoPronta, setSessaoPronta] = useState(false)
  const [sessao, setSessao] = useState<SessaoCriada | null>(null)
  const [etapa, setEtapa] = useState<Etapa>('carregando')
  const [aparencia, setAparencia] = useState<Aparencia | null>(null)
  const [prova, setProva] = useState<Prova>(PROVA_PRIMORDIOS)
  const [carteira, setCarteira] = useState<Carteira>({ ganhas: [], gastas: 0 })
  const carteiraRef = useRef(carteira)
  carteiraRef.current = carteira
  const moedas = moedasNaMao(carteira)

  useEffect(() => {
    const salva = localStorage.getItem(CHAVE_SESSAO)
    if (!salva) {
      setSessaoPronta(true)
      return
    }
    try {
      setSessao(JSON.parse(salva) as SessaoCriada)
    } catch {
      localStorage.removeItem(CHAVE_SESSAO)
    }
    setSessaoPronta(true)
  }, [])

  useEffect(() => {
    if (!sessao) {
      return
    }
    let ativo = true
    buscarAparencia(sessao.codigo)
      .then((salva) => {
        if (!ativo) {
          return
        }
        setAparencia((atual) => (atual?.salva ? atual : salva))
        setEtapa((atual) => (visitaEmAndamento(atual) ? atual : salva.salva ? 'lobby' : 'personagem'))
      })
      .catch(() => {
        if (ativo) {
          setEtapa('personagem')
        }
      })
    return () => {
      ativo = false
    }
  }, [sessao])

  useEffect(() => {
    setCarteira(sessao ? lerCarteira(sessao.codigo) : { ganhas: [], gastas: 0 })
  }, [sessao])

  function entrar(criada: SessaoCriada) {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(criada))
    setSessao(criada)
    setEtapa('personagem')
  }

  function registrarAcerto() {
    const atual = carteiraRef.current
    if (!sessao || atual.ganhas.includes(prova.id)) {
      return false
    }
    const proxima = { ...atual, ganhas: [...atual.ganhas, prova.id] }
    carteiraRef.current = proxima
    setCarteira(proxima)
    gravarCarteira(sessao.codigo, proxima)
    return true
  }

  function gastarMoeda() {
    const atual = carteiraRef.current
    if (!sessao || moedasNaMao(atual) < 1) {
      return false
    }
    const proxima = { ...atual, gastas: atual.gastas + 1 }
    carteiraRef.current = proxima
    setCarteira(proxima)
    gravarCarteira(sessao.codigo, proxima)
    return true
  }

  function trocarNome() {
    localStorage.removeItem(CHAVE_SESSAO)
    setSessao(null)
    setAparencia(null)
    setEtapa('personagem')
  }

  if (!sessaoPronta || (sessao && etapa === 'carregando')) {
    return <main className="abrindo">Abrindo o museu...</main>
  }

  if (!sessao) {
    return <TelaLogin onEntrar={entrar} />
  }

  if (etapa === 'tiro' && aparencia) {
    return (
      <TelaTiro
        aparencia={aparencia}
        prova={prova}
        moedas={moedas}
        jaTem={carteira.ganhas.includes(prova.id)}
        onAcertar={registrarAcerto}
        onVoltar={() => setEtapa('lobby')}
      />
    )
  }

  if (etapa === 'nuvem' && aparencia) {
    return (
      <TelaNuvem
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_NUVEM)
          setEtapa('tiro')
        }}
      />
    )
  }

  if (etapa === 'internet' && aparencia) {
    return (
      <TelaInternet
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_INTERNET)
          setEtapa('tiro')
        }}
      />
    )
  }

  if (etapa === 'expansao' && aparencia) {
    return (
      <TelaExpansao
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_EXPANSAO)
          setEtapa('tiro')
        }}
      />
    )
  }

  if (etapa === 'fundacao' && aparencia) {
    return (
      <TelaFundacao
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_FUNDACAO)
          setEtapa('tiro')
        }}
      />
    )
  }

  if (etapa === 'primordios' && aparencia) {
    return (
      <TelaPrimordios
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_PRIMORDIOS)
          setEtapa('tiro')
        }}
      />
    )
  }

  if (etapa === 'roleta' && aparencia) {
    return <TelaRoleta moedas={moedas} onGastar={gastarMoeda} onVoltar={() => setEtapa('lobby')} />
  }

  if (etapa === 'lobby' && aparencia) {
    return (
      <TelaLobby
        sessao={sessao}
        aparencia={aparencia}
        moedas={moedas}
        onAjustarVisual={() => setEtapa('personagem')}
        onTrocarNome={trocarNome}
        onEntrarFase={(fase) => {
          const destino = {
            PRIMORDIOS: 'primordios',
            FUNDACAO: 'fundacao',
            EXPANSAO: 'expansao',
            INTERNET: 'internet',
            ERA_DIGITAL: 'nuvem',
          } as const
          setEtapa(destino[fase])
        }}
        onEntrarRoleta={() => {
          setEtapa('roleta')
        }}
      />
    )
  }

  return (
    <TelaPersonagem
      sessao={sessao}
      onTrocarNome={trocarNome}
      onEntrar={(salva) => {
        setAparencia(salva)
        setEtapa('lobby')
      }}
    />
  )
}
