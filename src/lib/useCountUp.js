import { useEffect, useRef, useState } from 'react'

/**
 * Anima um número em passos discretos (sem easing suave) — efeito "count-up mecânico".
 */
export function useCountUp(valorFinal, { duracaoMs = 600, passos = 16 } = {}) {
  const [valorExibido, setValorExibido] = useState(valorFinal)
  const valorAnteriorRef = useRef(valorFinal)

  useEffect(() => {
    const valorInicial = valorAnteriorRef.current
    const diferenca = valorFinal - valorInicial
    valorAnteriorRef.current = valorFinal

    if (diferenca === 0) {
      setValorExibido(valorFinal)
      return
    }

    let passoAtual = 0
    const intervalo = setInterval(() => {
      passoAtual += 1
      if (passoAtual >= passos) {
        setValorExibido(valorFinal)
        clearInterval(intervalo)
        return
      }
      setValorExibido(valorInicial + diferenca * (passoAtual / passos))
    }, duracaoMs / passos)

    return () => clearInterval(intervalo)
  }, [valorFinal, duracaoMs, passos])

  return valorExibido
}
