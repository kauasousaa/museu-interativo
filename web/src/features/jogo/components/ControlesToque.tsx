import { useEffect, useState, type PointerEvent } from 'react'
import './ControlesToque.css'

function telaDeToque() {
  const estreita = window.matchMedia('(max-width: 900px)').matches
  const grossa = window.matchMedia('(pointer: coarse)').matches
  return estreita || grossa || navigator.maxTouchPoints > 0
}

function pressionar(tecla: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: tecla, bubbles: true, cancelable: true }))
}

function soltar(tecla: string) {
  window.dispatchEvent(new KeyboardEvent('keyup', { key: tecla, bubbles: true, cancelable: true }))
}

function segurar(tecla: string) {
  function iniciar(evento: PointerEvent<HTMLButtonElement>) {
    evento.preventDefault()
    evento.currentTarget.setPointerCapture(evento.pointerId)
    pressionar(tecla)
  }
  function terminar(evento: PointerEvent<HTMLButtonElement>) {
    if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }
    soltar(tecla)
  }
  return {
    onPointerDown: iniciar,
    onPointerUp: terminar,
    onPointerCancel: terminar,
  }
}

export function ControlesToque() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const atualizar = () => setVisivel(telaDeToque())
    atualizar()
    const estreita = window.matchMedia('(max-width: 900px)')
    const grossa = window.matchMedia('(pointer: coarse)')
    estreita.addEventListener('change', atualizar)
    grossa.addEventListener('change', atualizar)
    window.addEventListener('resize', atualizar)
    return () => {
      estreita.removeEventListener('change', atualizar)
      grossa.removeEventListener('change', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [])

  if (!visivel) {
    return null
  }

  return (
    <div className="controles-toque">
      <div className="cruz" aria-label="Direção">
        <button type="button" className="tecla" aria-label="Cima" {...segurar('w')}>
          ↑
        </button>
        <button type="button" className="tecla" aria-label="Esquerda" {...segurar('a')}>
          ←
        </button>
        <button type="button" className="tecla" aria-label="Baixo" {...segurar('s')}>
          ↓
        </button>
        <button type="button" className="tecla" aria-label="Direita" {...segurar('d')}>
          →
        </button>
      </div>
      <div className="acoes-toque">
        <button type="button" className="tecla acao" aria-label="Pular" {...segurar('w')}>
          Pular
        </button>
        <button type="button" className="tecla acao" aria-label="Entrar" {...segurar('e')}>
          Entrar
        </button>
      </div>
    </div>
  )
}
