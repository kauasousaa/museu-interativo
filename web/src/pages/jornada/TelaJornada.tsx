import { JORNADA } from '../../features/jogo/fase/jornada'
import type { SessaoCriada } from '../../types/sessao'
import './TelaJornada.css'

type Propriedades = {
  sessao: SessaoCriada
  fasesConcluidas: string[]
  onVoltar: () => void
}

export function TelaJornada({ sessao, fasesConcluidas, onVoltar }: Propriedades) {
  const feitas = new Set(fasesConcluidas)
  const total = JORNADA.filter((capitulo) => feitas.has(capitulo.id)).length

  return (
    <main className="tela-jornada">
      <header>
        <p className="selo">fim da visita · eixo software</p>
        <h1>O que esta visita ensinou</h1>
        <p>
          {sessao.apelido} concluiu {total} de {JORNADA.length} épocas. Cada fase aberta, cada texto lido e cada
          resposta ficaram gravados na sessão.
        </p>
      </header>
      <ol>
        {JORNADA.map((capitulo) => {
          const feita = feitas.has(capitulo.id)
          return (
            <li key={capitulo.id} className={feita ? 'feita' : 'pendente'}>
              <p className="quando">
                {capitulo.quando} · {feita ? 'concluída' : 'ainda não concluída'}
              </p>
              <h2>{capitulo.nome}</h2>
              {feita ? (
                <>
                  <p>{capitulo.aprendeu}</p>
                  <p>{capitulo.brasil}</p>
                </>
              ) : (
                <p>Entre na ala, leia a história e acerte a prova para guardar esta época.</p>
              )}
              <h3>Fontes</h3>
              <ul>
                {capitulo.fontes.map((fonte) => (
                  <li key={fonte}>{fonte}</li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
      <button type="button" onClick={onVoltar}>
        Voltar ao museu
      </button>
    </main>
  )
}
