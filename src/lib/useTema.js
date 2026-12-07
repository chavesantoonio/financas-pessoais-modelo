import { useEffect, useState } from 'react'

const CHAVE_TEMA = 'tema'

function lerTemaInicial() {
  return window.localStorage.getItem(CHAVE_TEMA) === 'escuro'
}

/**
 * Controla o tema claro/escuro do app, persistindo a escolha em localStorage
 * e aplicando/removendo a classe "dark" no <html> (usada pelas variáveis de cor em index.css).
 */
export function useTema() {
  const [escuro, setEscuro] = useState(lerTemaInicial)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', escuro)
    window.localStorage.setItem(CHAVE_TEMA, escuro ? 'escuro' : 'claro')
  }, [escuro])

  function alternarTema() {
    setEscuro((atual) => !atual)
  }

  return [escuro, alternarTema]
}
