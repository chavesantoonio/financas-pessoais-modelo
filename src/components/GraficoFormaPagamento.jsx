import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { agruparPorFormaPagamento } from '../lib/kpis'
import { formatarMoeda } from '../lib/format'

const CORES_FORMA = {
  Pix: 'bg-relva',
  Crédito: 'bg-eletrico',
  Débito: 'bg-gema',
  'Dinheiro Físico': 'bg-tijolo',
}

function corForma(forma) {
  return CORES_FORMA[forma] ?? 'bg-ink/40'
}

const colunaVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

const rotuloVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
}

function GraficoFormaPagamento({ lancamentos, mes }) {
  const dados = useMemo(() => agruparPorFormaPagamento(lancamentos, mes), [lancamentos, mes])

  const totalGeral = useMemo(() => dados.reduce((soma, d) => soma + d.valor, 0), [dados])
  const maiorValor = Math.max(...dados.map((d) => d.valor), 1)

  return (
    <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-4">
        Gastos por forma de pagamento
      </p>

      {totalGeral === 0 ? (
        <p className="text-sm text-ink/60 py-8 text-center">
          Nenhuma despesa com forma de pagamento registrada neste mês.
        </p>
      ) : (
        <>
          <div className="relative w-full aspect-[3/1] min-h-[90px] max-h-40">
            {/* eixos e linhas de grade imaginárias, só de referência visual */}
            <div className="absolute inset-0 flex flex-col justify-between border-l-[2px] border-b-[2px] border-ink/40 pointer-events-none">
              <div className="border-t border-dashed border-ink/20" />
              <div className="border-t border-dashed border-ink/20" />
              <div className="border-t border-dashed border-ink/20" />
              <div className="border-t border-dashed border-ink/20" />
              <div />
            </div>

            <motion.div
              variants={colunaVariants}
              initial="hidden"
              animate="show"
              className="absolute inset-0 flex items-end justify-around gap-3 px-2"
            >
              {dados.map((entrada, index) => {
                const altura = (entrada.valor / maiorValor) * 100

                return (
                  <motion.div
                    key={entrada.forma}
                    variants={rotuloVariants}
                    className="w-full h-full flex items-end"
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${altura}%` }}
                      transition={{ duration: 0.7, ease: 'easeOut', delay: index * 0.08 }}
                      className={`w-full rounded-t-[3px] border-[3px] border-b-0 border-ink ${corForma(entrada.forma)}`}
                    />
                  </motion.div>
                )
              })}
            </motion.div>
          </div>

          <div className="flex justify-around gap-3 px-2 mt-2">
            {dados.map((entrada) => (
              <div key={entrada.forma} className="flex flex-col items-center">
                <span className="text-xs font-bold tabular-nums">{formatarMoeda(entrada.valor)}</span>
                <span className="text-[11px] font-semibold text-ink/70 text-center leading-tight">
                  {entrada.forma}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default GraficoFormaPagamento
