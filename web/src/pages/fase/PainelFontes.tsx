import { useState } from 'react'

type Propriedades = {
  fontes: readonly string[]
}

export function PainelFontes({ fontes }: Propriedades) {
  const [aberto, setAberto] = useState(false)
  if (fontes.length === 0) {
    return null
  }
  return (
    <>
      <button type="button" onClick={() => setAberto((atual) => !atual)}>
        {aberto ? 'Fechar fontes' : 'Fontes'}
      </button>
      {aberto && (
        <aside className="painel-fontes" aria-label="Fontes desta época">
          <h2>Fontes</h2>
          <ul>
            {fontes.map((fonte) => (
              <li key={fonte}>{fonte}</li>
            ))}
          </ul>
        </aside>
      )}
    </>
  )
}
