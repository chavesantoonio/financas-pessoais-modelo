import { motion } from 'framer-motion'
import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import { agruparSaldoDecrescente, calcularRenda } from '../lib/kpis'
import { formatarMoeda } from '../lib/format'

function mesAtualComoString() {
  const hoje = new Date()
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`
}

function TooltipPersonalizado({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="border-[3px] border-ink rounded bg-white shadow-brutal px-3 py-2 text-xs">
      <p className="font-bold mb-1">{label === 0 ? 'Início do mês' : `Dia ${label}`}</p>
      <p className="font-semibold" style={{ color: '#7B2FFF' }}>
        Saldo restante: {formatarMoeda(payload[0].value)}
      </p>
    </div>
  )
}

function GraficoLinha({ lancamentos, mesSelecionado, temaEscuro }) {
  const dados = useMemo(
    () => agruparSaldoDecrescente(lancamentos, mesSelecionado),
    [lancamentos, mesSelecionado],
  )
  const renda = useMemo(() => calcularRenda(lancamentos, mesSelecionado), [lancamentos, mesSelecionado])

  const diaAtual = mesSelecionado === mesAtualComoString() ? new Date().getDate() : null
  const corTexto = temaEscuro ? '#f2f2ee' : '#111111'
  const corGrade = temaEscuro ? '#f2f2ee33' : '#11111133'

  if (renda === 0) {
    return (
      <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-8">
        <p className="text-sm text-ink/60 text-center">Sem renda registrada neste mês.</p>
      </section>
    )
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-2">
        Renda restante ao longo do mês
      </p>
      <div className="w-full aspect-[16/9] min-h-[160px] max-h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={dados} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="gradienteSaldo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7B2FFF" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#7B2FFF" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke={corGrade} vertical={false} />
            <XAxis
              dataKey="dia"
              interval={4}
              tick={{ fontSize: 11, fill: corTexto }}
              axisLine={{ stroke: corTexto, strokeWidth: 2 }}
              tickLine={false}
            />
            <Tooltip content={<TooltipPersonalizado />} />
            <ReferenceLine y={0} stroke="#FF3B30" strokeDasharray="3 3" />
            {diaAtual && <ReferenceLine x={diaAtual} stroke={corTexto} strokeDasharray="3 3" />}
            <Area
              type="stepAfter"
              dataKey="saldo"
              name="Saldo restante"
              stroke="#7B2FFF"
              strokeWidth={3}
              fill="url(#gradienteSaldo)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  )
}

export default GraficoLinha
