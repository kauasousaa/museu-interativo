const CHAVE = 'museu.moedas'

export type Carteira = {
  ganhas: string[]
  gastas: number
}

const VAZIA: Carteira = { ganhas: [], gastas: 0 }

function ids(lista: unknown) {
  if (!Array.isArray(lista)) {
    return []
  }
  return lista.filter((item): item is string => typeof item === 'string')
}

export function lerCarteira(codigo: string): Carteira {
  const bruto = localStorage.getItem(`${CHAVE}.${codigo}`)
  if (!bruto) {
    return VAZIA
  }
  try {
    const dado = JSON.parse(bruto) as unknown
    if (Array.isArray(dado)) {
      return { ganhas: ids(dado), gastas: 0 }
    }
    if (!dado || typeof dado !== 'object') {
      return VAZIA
    }
    const registro = dado as { ganhas?: unknown; gastas?: unknown }
    const gastas = typeof registro.gastas === 'number' && registro.gastas > 0 ? Math.floor(registro.gastas) : 0
    return { ganhas: ids(registro.ganhas), gastas }
  } catch {
    return VAZIA
  }
}

export function gravarCarteira(codigo: string, carteira: Carteira) {
  localStorage.setItem(`${CHAVE}.${codigo}`, JSON.stringify(carteira))
}

export function moedasNaMao(carteira: Carteira) {
  return Math.max(0, carteira.ganhas.length - carteira.gastas)
}
