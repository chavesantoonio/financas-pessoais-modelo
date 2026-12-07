import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from 'recharts'
import { agruparPorCategoria } from '../lib/kpis'
import { corCategoria } from '../lib/categoriaCores'
import { formatarMoeda, formatarDataCurta } from '../lib/format'

const ABAS = [
  { chave: 'fixa', rotulo: 'Fixas' },
  { chave: 'variavel', rotulo: 'Variáveis' },
]

const RADIAN = Math.PI / 180

const legendaVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0 },
}

function criarFatiaFn(indiceAtivo, corContorno) {
  return function Fatia(props) {
    const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, index } = props
    const ativa = indiceAtivo === index
    const apagada = indiceAtivo !== null && !ativa
    const angulo = -midAngle * RADIAN
    const deslocamento = ativa ? 10 : 0
    const tx = Math.cos(angulo) * deslocamento
    const ty = Math.sin(angulo) * deslocamento

    return (
      <g
        style={{
          transform: `translate(${tx}px, ${ty}px) scale(${ativa ? 1.05 : 1})`,
          transformOrigin: `${cx}px ${cy}px`,
          transition: 'transform 0.28s ease-out, opacity 0.28s ease-out',
          opacity: apagada ? 0.3 : 1,
          cursor: 'pointer',
        }}
      >
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke={ativa ? corContorno : 'none'}
          strokeWidth={ativa ? 2 : 0}
        />
      </g>
    )
  }
}

function GraficoPizza({ lancamentos, mes, temaEscuro }) {
  const [aba, setAba] = useState('fixa')
  const [indiceAtivo, setIndiceAtivo] = useState(null)

  const dados = useMemo(
    () => agruparPorCategoria(lancamentos, mes, aba),
    [lancamentos, mes, aba],
  )

  useEffect(() => {
    setIndiceAtivo(null)
  }, [aba, mes])

  const totalDados = useMemo(() => dados.reduce((soma, d) => soma + d.valor, 0), [dados])

  const fatiaSelecionada = indiceAtivo !== null ? dados[indiceAtivo] : null
  const percentualSelecionado =
    fatiaSelecionada && totalDados > 0 ? (fatiaSelecionada.valor / totalDados) * 100 : 0

  const lancamentosSelecionados = useMemo(() => {
    if (!fatiaSelecionada) return []
    return lancamentos
      .filter(
        (l) =>
          l.Mes === mes &&
          l.Tipo === 'despesa' &&
          l.Natureza === aba &&
          l.Categoria === fatiaSelecionada.categoria,
      )
      .sort((a, b) => b.Data.getTime() - a.Data.getTime())
  }, [fatiaSelecionada, lancamentos, mes, aba])

  const aoClicarFatia = (_, index) => {
    setIndiceAtivo((atual) => (atual === index ? null : index))
  }

  return (
    <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
      <div className="flex gap-2 mb-4">
        {ABAS.map(({ chave, rotulo }) => (
          <button
            key={chave}
            type="button"
            onClick={() => setAba(chave)}
            className={`flex-1 border-[3px] border-ink rounded px-3 py-1.5 text-sm font-bold uppercase tracking-wide active:shadow-none ${
              aba === chave ? 'bg-eletrico text-cream shadow-brutal' : 'bg-cream text-ink'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {dados.length === 0 ? (
        <p className="text-sm text-ink/60 py-8 text-center">
          Sem despesas {aba === 'fixa' ? 'fixas' : 'variáveis'} neste mês.
        </p>
      ) : (
        <>
          <motion.div
            key={aba}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-full aspect-[16/9] min-h-[160px] max-h-64"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dados}
                  dataKey="valor"
                  nameKey="categoria"
                  innerRadius="55%"
                  outerRadius="90%"
                  paddingAngle={2}
                  isAnimationActive
                  animationDuration={700}
                  animationEasing="ease-out"
                  shape={criarFatiaFn(indiceAtivo, temaEscuro ? '#f2f2ee' : '#111111')}
                  onClick={aoClicarFatia}
                >
                  {dados.map((entrada) => (
                    <Cell key={entrada.categoria} fill={corCategoria(entrada.categoria)} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.ul
            key={`${aba}-legenda`}
            variants={legendaVariants}
            initial="hidden"
            animate="show"
            className="mt-4 flex flex-col gap-2"
          >
            {dados.map((entrada, index) => (
              <motion.li
                key={entrada.categoria}
                variants={itemVariants}
                className="flex items-center justify-between text-sm transition-opacity duration-200"
                style={{ opacity: indiceAtivo !== null && indiceAtivo !== index ? 0.35 : 1 }}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 rounded-sm border border-ink/20"
                    style={{ backgroundColor: corCategoria(entrada.categoria) }}
                  />
                  {entrada.categoria}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatarMoeda(entrada.valor)}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        </>
      )}

      {createPortal(
        <AnimatePresence>
          {fatiaSelecionada && (
            <motion.div
              key="overlay-fatia"
              className="fixed inset-0 z-[999] bg-ink/50 flex items-center justify-center px-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={() => setIndiceAtivo(null)}
            >
              <motion.div
                className="w-full max-w-sm max-h-[80vh] flex flex-col bg-cream border-[3px] border-ink rounded-[5px] shadow-brutal p-5"
                initial={{ y: 24, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 16, opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-3 shrink-0">
                  <span className="flex items-center gap-2 font-display font-bold uppercase tracking-wide text-sm">
                    <span
                      className="inline-block w-3 h-3 rounded-sm border border-ink/20"
                      style={{ backgroundColor: corCategoria(fatiaSelecionada.categoria) }}
                    />
                    {fatiaSelecionada.categoria}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIndiceAtivo(null)}
                    className="text-ink/50 leading-none text-lg px-1"
                    aria-label="Fechar detalhes"
                  >
                    ✕
                  </button>
                </div>

                <p className="font-display text-3xl font-bold tabular-nums shrink-0">
                  {formatarMoeda(fatiaSelecionada.valor)}
                </p>

                <div className="flex items-center justify-between mt-2 mb-3 pb-3 border-b-[2px] border-ink/15 text-sm text-ink/60 shrink-0">
                  <span>{percentualSelecionado.toFixed(1)}% do total de {aba === 'fixa' ? 'fixas' : 'variáveis'}</span>
                  <span>
                    {lancamentosSelecionados.length} lançamento{lancamentosSelecionados.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <ul className="flex flex-col overflow-y-auto -mx-1 px-1">
                  {lancamentosSelecionados.map((lancamento, indice) => (
                    <li
                      key={`${lancamento.Nome}-${lancamento.Data.getTime()}-${indice}`}
                      className={`flex items-center gap-3 py-2 ${
                        indice > 0 ? 'border-t-[2px] border-ink/10' : ''
                      }`}
                    >
                      <span className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{lancamento.Nome}</p>
                        <p className="text-xs text-ink/50 truncate">
                          {formatarDataCurta(lancamento.Data)}
                          {lancamento.Descricao ? ` · ${lancamento.Descricao}` : ''}
                        </p>
                      </span>
                      <span className="font-display font-bold tabular-nums text-sm shrink-0 text-tijolo">
                        -{formatarMoeda(lancamento.Valor)}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  )
}

export default GraficoPizza
