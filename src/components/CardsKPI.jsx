import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { formatarMoeda } from '../lib/format'
import { useCountUp } from '../lib/useCountUp'
import {
  calcularRenda,
  calcularDespesasFixas,
  calcularDespesasVariaveis,
  calcularSaldo,
} from '../lib/kpis'

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, rotate: 0 },
  show: (rotacao) => ({
    opacity: 1,
    y: 0,
    rotate: rotacao,
    transition: { type: 'spring', stiffness: 300, damping: 16 },
  }),
}

function NumeroKPI({ valor, className }) {
  const valorAnimado = useCountUp(valor)
  return <p className={className}>{formatarMoeda(valorAnimado)}</p>
}

function CardsKPI({ lancamentos, mes }) {
  const renda = useMemo(() => calcularRenda(lancamentos, mes), [lancamentos, mes])
  const despesas = useMemo(
    () =>
      calcularDespesasFixas(lancamentos, mes) +
      calcularDespesasVariaveis(lancamentos, mes),
    [lancamentos, mes],
  )
  const saldo = useMemo(() => calcularSaldo(lancamentos, mes), [lancamentos, mes])
  const saldoPositivo = saldo >= 0

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4"
    >
      <motion.div
        variants={cardVariants}
        custom={-1}
        className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4 active:shadow-none"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
          Renda
        </p>
        <NumeroKPI
          valor={renda}
          className="font-display text-3xl font-extrabold text-relva mt-1 tabular-nums"
        />
      </motion.div>

      <motion.div
        variants={cardVariants}
        custom={1}
        className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4 active:shadow-none"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
          Despesas
        </p>
        <NumeroKPI
          valor={despesas}
          className="font-display text-3xl font-extrabold text-tijolo mt-1 tabular-nums"
        />
      </motion.div>

      <motion.div
        variants={cardVariants}
        custom={0}
        className={`col-span-2 border-[3px] border-ink rounded px-5 py-6 active:shadow-none ${
          saldoPositivo ? 'bg-gema shadow-brutal-gema' : 'bg-tijolo shadow-brutal-tijolo'
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-black/70">
          Saldo do mês
        </p>
        <NumeroKPI
          valor={saldo}
          className={`font-display text-5xl font-black mt-1 tabular-nums ${
            saldoPositivo ? 'text-black' : 'text-cream'
          }`}
        />
      </motion.div>
    </motion.div>
  )
}

export default CardsKPI
