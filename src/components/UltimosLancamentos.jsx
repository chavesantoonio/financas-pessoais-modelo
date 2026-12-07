import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react'
import { ultimosLancamentos } from '../lib/kpis'
import { formatarMoeda, formatarDataCurta } from '../lib/format'

const listaVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

function UltimosLancamentos({ lancamentos, mes }) {
  const recentes = useMemo(() => ultimosLancamentos(lancamentos, mes, 10), [lancamentos, mes])
  const [expandido, setExpandido] = useState(false)
  const visiveis = expandido ? recentes : recentes.slice(0, 3)

  return (
    <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-3">
        Últimos lançamentos
      </p>

      {recentes.length === 0 ? (
        <p className="text-sm text-ink/60 py-4 text-center">Nenhum lançamento neste mês.</p>
      ) : (
        <motion.ul variants={listaVariants} initial="hidden" animate="show" className="flex flex-col">
          {visiveis.map((lancamento, indice) => {
            const ehRenda = lancamento.Tipo === 'renda'
            return (
              <motion.li
                key={`${lancamento.Nome}-${lancamento.Data.getTime()}-${indice}`}
                variants={itemVariants}
                className={`flex items-center gap-3 py-2.5 ${
                  indice > 0 ? 'border-t-[2px] border-ink/15' : ''
                }`}
              >
                <span
                  className={`flex items-center justify-center w-8 h-8 shrink-0 rounded border-[2px] border-ink ${
                    ehRenda ? 'bg-relva' : 'bg-tijolo'
                  }`}
                >
                  {ehRenda ? (
                    <ArrowUpRight size={16} strokeWidth={3} className="text-ink" />
                  ) : (
                    <ArrowDownRight size={16} strokeWidth={3} className="text-cream" />
                  )}
                </span>
                <span className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{lancamento.Nome}</p>
                  <p className="text-xs text-ink/50 truncate">
                    {lancamento.Categoria} · {formatarDataCurta(lancamento.Data)}
                  </p>
                </span>
                <span
                  className={`font-display font-bold tabular-nums shrink-0 ${
                    ehRenda ? 'text-relva' : 'text-tijolo'
                  }`}
                >
                  {ehRenda ? '+' : '-'}
                  {formatarMoeda(lancamento.Valor)}
                </span>
              </motion.li>
            )
          })}
        </motion.ul>
      )}

      {recentes.length > 3 && (
        <button
          type="button"
          onClick={() => setExpandido((atual) => !atual)}
          className="w-full mt-3 flex items-center justify-center gap-1.5 border-[3px] border-ink rounded bg-cream px-3 py-2 text-sm font-bold uppercase tracking-wide active:shadow-none"
        >
          {expandido ? 'Ver menos' : `Ver mais (${recentes.length - 3})`}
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

export default UltimosLancamentos
