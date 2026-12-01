import { TOTAL_MOEDAS } from '../fase/provas'
import { Moeda } from './Moeda'

type Propriedades = {
  quantidade: number
}

export function Bolsa({ quantidade }: Propriedades) {
  const ganhas = Math.min(TOTAL_MOEDAS, Math.max(0, quantidade))
  return (
    <span className="bolsa" aria-label={`${ganhas} de ${TOTAL_MOEDAS} moedas`}>
      {Array.from({ length: TOTAL_MOEDAS }, (_, indice) => (
        <Moeda key={indice} cheia={indice < ganhas} />
      ))}
    </span>
  )
}
