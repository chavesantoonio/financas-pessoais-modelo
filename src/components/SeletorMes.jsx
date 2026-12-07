import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react'
import { formatarMesLabel } from '../lib/format'

const LIMIAR_SWIPE = 60

function SeletorMes({
  meses,
  mesSelecionado,
  onMudarMes,
  temaEscuro,
  aoAlternarTema,
  titulo = 'Meu Dinheiro',
  mostrarSeletor = true,
}) {
  const indiceAtual = meses.indexOf(mesSelecionado)
  const temAnterior = indiceAtual > 0
  const temProximo = indiceAtual >= 0 && indiceAtual < meses.length - 1

  function irParaAnterior() {
    if (temAnterior) onMudarMes(meses[indiceAtual - 1])
  }

  function irParaProximo() {
    if (temProximo) onMudarMes(meses[indiceAtual + 1])
  }

  function handleDragEnd(_event, info) {
    if (info.offset.x < -LIMIAR_SWIPE) irParaProximo()
    else if (info.offset.x > LIMIAR_SWIPE) irParaAnterior()
  }

  return (
    <header className="flex flex-col gap-4 pt-2">
      <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            {titulo}
          </h1>

        <button
          type="button"
          onClick={aoAlternarTema}
          aria-label="Alternar tema"
          className="p-2 border-[3px] border-ink rounded bg-white active:shadow-none shrink-0"
        >
          {temaEscuro ? <Sun size={16} strokeWidth={3} /> : <Moon size={16} strokeWidth={3} />}
        </button>
      </div>

      {mostrarSeletor && <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.4}
        onDragEnd={handleDragEnd}
        className="flex items-center justify-between border-[3px] border-ink bg-white rounded shadow-brutal px-2 py-3 select-none touch-pan-y"
      >
        <button
          type="button"
          onClick={irParaAnterior}
          disabled={!temAnterior}
          aria-label="Mês anterior"
          className="p-2 border-[3px] border-ink rounded bg-cream disabled:opacity-30 active:shadow-none"
        >
          <ChevronLeft size={20} strokeWidth={3} />
        </button>

        <span className="font-display text-lg font-bold">
          {formatarMesLabel(mesSelecionado)}
        </span>

        <button
          type="button"
          onClick={irParaProximo}
          disabled={!temProximo}
          aria-label="Próximo mês"
          className="p-2 border-[3px] border-ink rounded bg-cream disabled:opacity-30 active:shadow-none"
        >
          <ChevronRight size={20} strokeWidth={3} />
        </button>
      </motion.div>}
    </header>
  )
}

export default SeletorMes
