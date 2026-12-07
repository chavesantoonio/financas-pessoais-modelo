import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { calcularPercentualComprometido } from '../lib/kpis'
import { useCountUp } from '../lib/useCountUp'

function corDaBarra(percentual) {
  if (percentual >= 100) return 'bg-tijolo'
  if (percentual >= 80) return 'bg-gema'
  return 'bg-relva'
}

function BarraComprometido({ lancamentos, mes }) {
  const percentual = useMemo(
    () => calcularPercentualComprometido(lancamentos, mes),
    [lancamentos, mes],
  )
  const percentualAnimado = useCountUp(percentual)
  const largura = Math.min(percentual, 100)

  return (
    <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
      <div className="flex items-baseline justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
          % da renda comprometido
        </p>
        <p className="font-display text-xl font-extrabold tabular-nums">
          {percentualAnimado.toFixed(0)}%
        </p>
      </div>
      <div className="h-4 w-full border-[3px] border-ink rounded bg-cream overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${largura}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full ${corDaBarra(percentual)}`}
        />
      </div>
    </section>
  )
}

export default BarraComprometido
