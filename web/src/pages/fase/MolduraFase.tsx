import type { ReactNode } from 'react'
import { PainelFontes } from './PainelFontes'
import './TelaPrimordios.css'

type Propriedades = {
  tema: 'laboratorio' | 'expansao' | 'rede' | 'futuro'
  selo: string
  titulo: string
  controles: string
  concluida: boolean
  resumoTitulo: string
  resumoTexto: string
  fontes?: readonly string[]
  children: ReactNode
  onVoltar: () => void
  onConcluir: () => void
}

export function MolduraFase({
  tema,
  selo,
  titulo,
  controles,
  concluida,
  resumoTitulo,
  resumoTexto,
  fontes = [],
  children,
  onVoltar,
  onConcluir,
}: Propriedades) {
  return (
    <main className={`tela-fase tema-${tema}`}>
      <div className="miolo">{children}</div>
      <header className="guia">
        <div className="identidade">
          <p className="selo">{selo}</p>
          <h1>{titulo}</h1>
        </div>
        <div className="acoes">
          <PainelFontes fontes={fontes} />
          <button type="button" onClick={concluida ? onConcluir : onVoltar}>
            {concluida ? 'Ir para a prova' : 'Voltar ao museu'}
          </button>
        </div>
      </header>
      <p className="controles">{controles}</p>
      {concluida && (
        <article className="fim" aria-live="polite">
          <h2>{resumoTitulo}</h2>
          <p>{resumoTexto}</p>
          {fontes.length > 0 && (
            <ul>
              {fontes.map((fonte) => (
                <li key={fonte}>{fonte}</li>
              ))}
            </ul>
          )}
          <button type="button" onClick={onConcluir}>
            Ir para a prova
          </button>
        </article>
      )}
    </main>
  )
}
