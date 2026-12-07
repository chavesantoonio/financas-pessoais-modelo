import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { rankingMaioresGastos } from '../lib/kpis'
import { corCategoria } from '../lib/categoriaCores'
import { formatarMoeda } from '../lib/format'

const listaVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

function RankingGastos({ lancamentos, mes }) {
  const ranking = useMemo(
    () => rankingMaioresGastos(lancamentos, mes, 5),
    [lancamentos, mes],
  )
  const [expandido, setExpandido] = useState(false)
  const visiveis = expandido ? ranking : ranking.slice(0, 3)

  return (
    <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-3">
        Maiores gastos do mês
      </p>

      {ranking.length === 0 ? (
        <p className="text-sm text-ink/60 py-4 text-center">Sem gastos registrados.</p>
      ) : (
        <motion.ol variants={listaVariants} initial="hidden" animate="show" className="flex flex-col">
          {visiveis.map((lancamento, indice) => (
            <motion.li
              key={`${lancamento.Nome}-${lancamento.Data.getTime()}-${indice}`}
              variants={itemVariants}
              className={`flex items-center gap-3 py-2.5 ${
                indice > 0 ? 'border-t-[2px] border-ink/15' : ''
              }`}
            >
              <span className="flex items-center justify-center w-7 h-7 shrink-0 rounded bg-ink text-cream font-display font-bold text-sm">
                {indice + 1}
              </span>
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: corCategoria(lancamento.Categoria) }}
              />
              <span className="flex-1 min-w-0">
                <p className="font-semibold truncate">{lancamento.Nome}</p>
                <p className="text-xs text-ink/50 truncate">{lancamento.Categoria}</p>
              </span>
              <span className="font-display font-bold text-tijolo tabular-nums shrink-0">
                {formatarMoeda(lancamento.Valor)}
              </span>
            </motion.li>
          ))}
        </motion.ol>
      )}

      {ranking.length > 3 && (
        <button
          type="button"
          onClick={() => setExpandido((atual) => !atual)}
          className="w-full mt-3 flex items-center justify-center gap-1.5 border-[3px] border-ink rounded bg-cream px-3 py-2 text-sm font-bold uppercase tracking-wide active:shadow-none"
        >
          {expandido ? 'Ver menos' : `Ver mais (${ranking.length - 3})`}
          {expandido ? (
            <ChevronUp size={16} strokeWidth={3} />
          ) : (
            <ChevronDown size={16} strokeWidth={3} />
          )}
        </button>
      )}
    </section>
  )
}

export default RankingGastos
