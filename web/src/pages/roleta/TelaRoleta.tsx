import { useEffect, useState } from 'react'
import { Bolsa } from '../../features/jogo/moedas/Bolsa'
import { FATIAS, RESULTADO, rotacaoDoGiro } from '../../features/jogo/roleta/roleta'
import './TelaRoleta.css'

type Propriedades = {
  moedas: number
  onGastar: () => boolean
  onVoltar: () => void
}

const ANGULO = 360 / FATIAS.length

export function TelaRoleta({ moedas, onGastar, onVoltar }: Propriedades) {
  const [giro, setGiro] = useState(0)
  const [girando, setGirando] = useState(false)
  const [parado, setParado] = useState(false)
  const rotacao = rotacaoDoGiro(giro)
  const cores = FATIAS.map((fatia, indice) => `${fatia.cor} ${indice * ANGULO}deg ${(indice + 1) * ANGULO}deg`).join(', ')

  useEffect(() => {
    const aoPressionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        evento.preventDefault()
        onVoltar()
      }
    }
    window.addEventListener('keydown', aoPressionar)
    return () => window.removeEventListener('keydown', aoPressionar)
  }, [onVoltar])

  useEffect(() => {
    if (giro === 0) {
      return
    }
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tempo = window.setTimeout(() => {
      setParado(true)
      setGirando(false)
    }, reduzido ? 280 : 4300)
    return () => window.clearTimeout(tempo)
  }, [giro])

  function girar() {
    if (girando || moedas < 1 || !onGastar()) {
      return
    }
    setParado(false)
    setGirando(true)
    setGiro((atual) => atual + 1)
  }

  return (
    <main className="tela-roleta">
      <header>
        <div>
          <p className="selo">fim do corredor</p>
          <h1>Roleta de prêmios</h1>
        </div>
        <p className="carteira">
          <span>moedas</span>
          <Bolsa quantidade={moedas} />
        </p>
        <button type="button" className="voltar" onClick={onVoltar}>
          Voltar ao museu
        </button>
      </header>
      <div className="aro">
        <span className="ponteiro" />
        <div
          className="disco"
          style={{ background: `conic-gradient(from 0deg, ${cores})`, transform: `rotate(${rotacao}deg)` }}
        >
          {FATIAS.map((fatia, indice) => (
            <span key={fatia.nome} className="fatia" style={{ transform: `rotate(${indice * ANGULO + ANGULO / 2}deg)` }}>
              <em style={{ color: fatia.tinta }}>
                {fatia.nome === RESULTADO ? (
                  <>
                    NÃO FOI
                    <br />
                    DESSA
                    <br />
                    VEZ
                  </>
                ) : (
                  fatia.nome
                )}
              </em>
            </span>
          ))}
        </div>
        <span className="miolo" />
      </div>
      <p className="regra">Cada giro custa uma moeda.</p>
      {parado && (
        <article className="resultado" aria-live="polite">
          <h2>{RESULTADO}</h2>
          <p>O giro custou uma moeda.</p>
        </article>
      )}
      <button type="button" className="girar" onClick={girar} disabled={girando || moedas < 1}>
        {girando ? 'Girando...' : moedas < 1 ? 'Sem moeda' : 'Girar'}
      </button>
    </main>
  )
}
