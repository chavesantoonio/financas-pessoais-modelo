import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { calcularRendimentos, inicioSemana, nomeInstituicao } from '../lib/kpis'
import SeletorMes from './SeletorMes'

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const cores = ['#7b2fff', '#00a94b', '#ff3b30', '#d59b00', '#0077b6', '#b83280']
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' })
const dataCompleta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })

function Investimentos({ lancamentos, meses, mesSelecionado, onMudarMes, temaEscuro, aoAlternarTema }) {
  const [periodo, setPeriodo] = useState('mes')
  const [semana, setSemana] = useState(null)
  const resumo = useMemo(
    () => calcularRendimentos(lancamentos, mesSelecionado, periodo === 'semana' ? semana : null),
    [lancamentos, mesSelecionado, periodo, semana],
  )

  function selecionarSemana() {
    const datas = lancamentos.filter((l) => l.Mes === mesSelecionado && !Number.isNaN(l.Data.getTime())).map((l) => l.Data.getTime())
    const data = datas.length ? new Date(Math.max(...datas)) : new Date()
    setSemana(inicioSemana(data))
    setPeriodo('semana')
  }

  function mudarSemana(dias) {
    setSemana((atual) => new Date(atual.getTime() + dias * 86400000))
  }

  const fimSemana = semana && new Date(semana.getTime() + 6 * 86400000)
  const periodoLabel = periodo === 'semana' ? 'semana' : 'mês'

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex flex-col gap-6"
    >
      <SeletorMes
        titulo="Investimentos"
        meses={meses}
        mesSelecionado={mesSelecionado}
        onMudarMes={onMudarMes}
        temaEscuro={temaEscuro}
        aoAlternarTema={aoAlternarTema}
        mostrarSeletor={periodo === 'mes'}
      />

      <div className="flex gap-2" role="group" aria-label="Período dos rendimentos">
        <button type="button" aria-pressed={periodo === 'semana'} onClick={selecionarSemana} className={`flex-1 border-[3px] border-ink rounded px-3 py-2 font-bold ${periodo === 'semana' ? 'bg-eletrico text-cream' : 'bg-white'}`}>Semana</button>
        <button type="button" aria-pressed={periodo === 'mes'} onClick={() => setPeriodo('mes')} className={`flex-1 border-[3px] border-ink rounded px-3 py-2 font-bold ${periodo === 'mes' ? 'bg-eletrico text-cream' : 'bg-white'}`}>Mês</button>
      </div>
      {periodo === 'semana' && semana && (
        <div className="flex items-center justify-between border-[3px] border-ink bg-white rounded shadow-brutal px-2 py-3">
          <button type="button" onClick={() => mudarSemana(-7)} aria-label="Semana anterior" className="p-2 border-[3px] border-ink rounded bg-cream"><ChevronLeft size={20} strokeWidth={3} /></button>
          <span className="font-display font-bold text-center" aria-live="polite">{dataCompleta.format(semana)} – {dataCompleta.format(fimSemana)}</span>
          <button type="button" onClick={() => mudarSemana(7)} aria-label="Próxima semana" className="p-2 border-[3px] border-ink rounded bg-cream"><ChevronRight size={20} strokeWidth={3} /></button>
        </div>
      )}

      <section aria-label="Resumo dos rendimentos" className="grid grid-cols-2 gap-4">
        <div className="col-span-2 border-[3px] border-ink rounded bg-gema shadow-brutal-gema px-5 py-6 text-black">
          <p className="text-xs font-semibold uppercase tracking-wide text-black/70">Rendimentos {periodo === 'semana' ? 'da semana' : 'do mês'}</p>
          <p className="font-display text-4xl font-black mt-1 tabular-nums break-words">{moeda.format(resumo.totalMes)}</p>
        </div>
        <div className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">Total registrado</p>
          <p className="font-display text-xl font-extrabold mt-1 tabular-nums break-words">{moeda.format(resumo.total)}</p>
          <p className="text-xs text-ink/60 mt-1">Todos os meses</p>
        </div>
        <div className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">Lançamentos</p>
          <p className="font-display text-xl font-extrabold mt-1 tabular-nums">{resumo.quantidade}</p>
          <p className="text-xs text-ink/60 mt-1">No período selecionado</p>
        </div>
      </section>

      <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-3">Rendimentos por instituição {periodo === 'semana' ? 'na semana' : 'no mês'}</h2>
        {resumo.porOrigem.length === 0 ? (
          <p className="text-sm text-ink/60 py-4 text-center">Nenhum rendimento neste período.</p>
        ) : (
          <>
          {resumo.totalMes > 0 && resumo.porOrigem.every(({ valor }) => valor >= 0) && (
            <div className="w-full h-52" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={resumo.porOrigem} dataKey="valor" nameKey="origem" innerRadius="55%" outerRadius="90%" paddingAngle={resumo.porOrigem.length > 1 ? 2 : 0}>
                    {resumo.porOrigem.map(({ origem }, indice) => (
                      <Cell key={origem} fill={cores[indice % cores.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <ul>
            {resumo.porOrigem.map(({ origem, valor }, indice) => (
              <li key={origem} className={`flex justify-between gap-3 py-2.5 ${indice ? 'border-t-[2px] border-ink/15' : ''}`}>
                <span className="font-semibold min-w-0 break-words flex items-center gap-2"><span aria-hidden="true" className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: cores[indice % cores.length] }} />{origem}</span>
                <span className="font-display font-bold tabular-nums shrink-0">{moeda.format(valor)}{resumo.totalMes > 0 && resumo.porOrigem.every((item) => item.valor >= 0) ? ` (${(valor / resumo.totalMes * 100).toFixed(1).replace('.', ',')}%)` : ''}</span>
              </li>
            ))}
          </ul>
          </>
        )}
      </section>

      {resumo.lancamentos.length > 0 && (
        <section className="border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink/60 mb-3">Rendimentos registrados {periodoLabel === 'semana' ? 'na semana' : 'no mês'}</h2>
          <ul>
            {resumo.lancamentos.map((lancamento, indice) => (
              <li key={`${lancamento.Data.getTime()}-${indice}`} className={`flex justify-between gap-3 py-2.5 ${indice ? 'border-t-[2px] border-ink/15' : ''}`}>
                <span className="min-w-0">
                  <span className="font-semibold block break-words">{nomeInstituicao(lancamento.Origem)}</span>
                  <span className="text-xs text-ink/60">{dataCurta.format(lancamento.Data)}{lancamento.Descricao ? ` · ${lancamento.Descricao}` : ''}</span>
                </span>
                <span className="font-display font-bold tabular-nums shrink-0">{moeda.format(lancamento.Valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </motion.div>
  )
}

export default Investimentos
