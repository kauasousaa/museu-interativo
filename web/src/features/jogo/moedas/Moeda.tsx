import './Moeda.css'

type Propriedades = {
  cheia?: boolean
}

export function Moeda({ cheia = true }: Propriedades) {
  return <span className={cheia ? 'moeda cheia' : 'moeda'} />
}
