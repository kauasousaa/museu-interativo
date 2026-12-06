import { useEffect, useRef, useState, type ReactNode } from 'react'
import { TelaLogin } from './pages/login/TelaLogin'
import { TelaLobby } from './pages/lobby/TelaLobby'
import { TelaPersonagem } from './pages/personagem/TelaPersonagem'
import { TelaJornada } from './pages/jornada/TelaJornada'
import { ProvedorVisita } from './features/visita/Visita'
import {
  PROVA_EXPANSAO,
  PROVA_FUNDACAO,
  PROVA_INTERNET,
  PROVA_NUVEM,
  PROVA_PRIMORDIOS,
  TOTAL_MOEDAS,
  type Prova,
} from './features/jogo/fase/provas'
import { provaDaTela, TELA_POR_PROVA, type CodigoTela } from './features/jogo/fase/jornada'
import type { CodigoFase } from './features/jogo/lobby/fases'
import { TelaExpansao } from './pages/fase/TelaExpansao'
import { TelaFundacao } from './pages/fase/TelaFundacao'
import { TelaInternet } from './pages/fase/TelaInternet'
import { TelaNuvem } from './pages/fase/TelaNuvem'
import { TelaPrimordios } from './pages/fase/TelaPrimordios'
import { TelaTiro } from './pages/tiro/TelaTiro'
import { gravarCarteira, lerCarteira, moedasNaMao, type Carteira } from './features/jogo/moedas/moedas'
import { ControlesToque } from './features/jogo/components/ControlesToque'
import { TelaRoleta } from './pages/roleta/TelaRoleta'
import { buscarAparencia } from './services/api/aparencia'
import { buscarProgresso, registrarInteracao } from './services/api/interacao'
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
  | 'jornada'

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
    localStorage.removeItem(CHAVE_SESSAO)
    setSessao(null)
    setAparencia(null)
    setEtapa('personagem')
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
    if (!sessao) {
      setCarteira({ ganhas: [], gastas: 0 })
      return
    }
    const local = lerCarteira(sessao.codigo)
    setCarteira(local)
    let ativo = true
    buscarProgresso(sessao.codigo)
      .then((progresso) => {
        if (!ativo) {
          return
        }
        setCarteira((atual) => {
          const doServidor = progresso.fasesConcluidas
            .map((tela) => provaDaTela(tela))
            .filter((id): id is string => id !== null)
          const ganhas = [...new Set([...atual.ganhas, ...doServidor])]
          const proxima = { ganhas, gastas: atual.gastas }
          gravarCarteira(sessao.codigo, proxima)
          return proxima
        })
      })
      .catch(() => undefined)
    return () => {
      ativo = false
    }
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

  const visita = sessao
  const fasesConcluidas = carteira.ganhas
    .map((id) => TELA_POR_PROVA[id])
    .filter((tela): tela is CodigoTela => tela !== undefined)

  function entrarNaFase(fase: CodigoFase) {
    void registrarInteracao(visita.codigo, { tipoEvento: 'FASE_INICIADA', tela: fase, detalhe: fase })
    void registrarInteracao(visita.codigo, { tipoEvento: 'PERIODO_ACESSADO', tela: fase, detalhe: fase })
    const destino = {
      PRIMORDIOS: 'primordios',
      FUNDACAO: 'fundacao',
      EXPANSAO: 'expansao',
      INTERNET: 'internet',
      ERA_DIGITAL: 'nuvem',
    } as const
    setEtapa(destino[fase])
  }

  function sairDaProva() {
    setEtapa(carteira.ganhas.length >= TOTAL_MOEDAS ? 'jornada' : 'lobby')
  }

  let tela: ReactNode
  if (etapa === 'jornada') {
    tela = <TelaJornada sessao={sessao} fasesConcluidas={fasesConcluidas} onVoltar={() => setEtapa('lobby')} />
  } else if (etapa === 'tiro' && aparencia) {
    tela = (
      <TelaTiro
        aparencia={aparencia}
        prova={prova}
        moedas={moedas}
        jaTem={carteira.ganhas.includes(prova.id)}
        onAcertar={registrarAcerto}
        onVoltar={sairDaProva}
      />
    )
  } else if (etapa === 'nuvem' && aparencia) {
    tela = (
      <TelaNuvem
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_NUVEM)
          setEtapa('tiro')
        }}
      />
    )
  } else if (etapa === 'internet' && aparencia) {
    tela = (
      <TelaInternet
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_INTERNET)
          setEtapa('tiro')
        }}
      />
    )
  } else if (etapa === 'expansao' && aparencia) {
    tela = (
      <TelaExpansao
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_EXPANSAO)
          setEtapa('tiro')
        }}
      />
    )
  } else if (etapa === 'fundacao' && aparencia) {
    tela = (
      <TelaFundacao
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_FUNDACAO)
          setEtapa('tiro')
        }}
      />
    )
  } else if (etapa === 'primordios' && aparencia) {
    tela = (
      <TelaPrimordios
        aparencia={aparencia}
        onVoltar={() => setEtapa('lobby')}
        onConcluir={() => {
          setProva(PROVA_PRIMORDIOS)
          setEtapa('tiro')
        }}
      />
    )
  } else if (etapa === 'roleta' && aparencia) {
    tela = <TelaRoleta moedas={moedas} onGastar={gastarMoeda} onVoltar={() => setEtapa('lobby')} />
  } else if (etapa === 'lobby' && aparencia) {
    tela = (
      <TelaLobby
        sessao={sessao}
        aparencia={aparencia}
        moedas={moedas}
        epocasConcluidas={fasesConcluidas.length}
        onAjustarVisual={() => setEtapa('personagem')}
        onTrocarNome={trocarNome}
        onEntrarFase={entrarNaFase}
        onEntrarRoleta={() => setEtapa('roleta')}
        onVerJornada={() => setEtapa('jornada')}
      />
    )
  } else {
    tela = (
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

  const comToque =
    etapa === 'lobby' ||
    etapa === 'primordios' ||
    etapa === 'fundacao' ||
    etapa === 'expansao' ||
    etapa === 'internet' ||
    etapa === 'nuvem'

  return (
    <ProvedorVisita codigo={visita.codigo}>
      {tela}
      {comToque && <ControlesToque />}
    </ProvedorVisita>
  )
}
