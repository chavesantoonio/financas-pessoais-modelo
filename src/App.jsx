import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchLancamentos } from './lib/fetchData'
import { useTema } from './lib/useTema'
import SeletorMes from './components/SeletorMes'
import CardsKPI from './components/CardsKPI'
import BarraComprometido from './components/BarraComprometido'
import GraficoPizza from './components/GraficoPizza'
import GraficoFormaPagamento from './components/GraficoFormaPagamento'
import GraficoLinha from './components/GraficoLinha'
import RankingGastos from './components/RankingGastos'
import UltimosLancamentos from './components/UltimosLancamentos'
import Footer from './components/Footer'
import DashboardSkeleton from './components/DashboardSkeleton'
import ErroCarregamento from './components/ErroCarregamento'
import BarraNavegacao from './components/BarraNavegacao'
import Investimentos from './components/Investimentos'

const INTERVALO_ATUALIZACAO_MS = 5 * 60 * 1000

function mesesDisponiveis(lancamentos) {
  return Array.from(new Set(lancamentos.map((l) => l.Mes))).sort()
}

function App() {
  const [lancamentos, setLancamentos] = useState([])
  const [mesSelecionado, setMesSelecionado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState(null)
  const [erroAtualizacao, setErroAtualizacao] = useState(null)
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null)
  const [paginaAtiva, setPaginaAtiva] = useState('dashboard')
  const [temaEscuro, alternarTema] = useTema()

  const carregarDados = useCallback(async ({ silencioso = false } = {}) => {
    if (silencioso) {
      setAtualizando(true)
      setErroAtualizacao(null)
    } else {
      setCarregando(true)
      setErro(null)
    }

    try {
      const dados = await fetchLancamentos()
      setLancamentos(dados)
      setUltimaAtualizacao(new Date())
      setErro(null)
      setErroAtualizacao(null)
      setMesSelecionado((mesAtual) => {
        if (mesAtual) return mesAtual
        const meses = mesesDisponiveis(dados)
        return meses[meses.length - 1] ?? null
      })
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : 'Erro ao carregar dados'
      if (silencioso) {
        setErroAtualizacao(mensagem)
      } else {
        setErro(mensagem)
      }
    } finally {
      if (silencioso) {
        setAtualizando(false)
      } else {
        setCarregando(false)
      }
    }
  }, [])

  useEffect(() => {
    carregarDados()
    const intervalId = setInterval(() => {
      carregarDados({ silencioso: true })
    }, INTERVALO_ATUALIZACAO_MS)
    return () => clearInterval(intervalId)
  }, [carregarDados])

  const meses = useMemo(() => mesesDisponiveis(lancamentos), [lancamentos])

  if (carregando) {
    return <DashboardSkeleton />
  }

  if (erro) {
    return <ErroCarregamento mensagem={erro} onTentarNovamente={() => carregarDados()} />
  }

  return (
    <div className="min-h-screen bg-cream max-w-md mx-auto px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 flex flex-col gap-8 overflow-x-hidden">

      {paginaAtiva === 'investimentos' ? (
        <AnimatePresence mode="wait">
          <Investimentos
            key="investimentos"
            lancamentos={lancamentos}
            meses={meses}
            mesSelecionado={mesSelecionado}
            onMudarMes={setMesSelecionado}
            temaEscuro={temaEscuro}
            aoAlternarTema={alternarTema}
          />
        </AnimatePresence>
      ) : (
        <>
          <SeletorMes
            meses={meses}
            mesSelecionado={mesSelecionado}
            onMudarMes={setMesSelecionado}
            temaEscuro={temaEscuro}
            aoAlternarTema={alternarTema}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={mesSelecionado}
              initial={{ x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="flex flex-col gap-8"
            >
              <CardsKPI lancamentos={lancamentos} mes={mesSelecionado} />
              <BarraComprometido lancamentos={lancamentos} mes={mesSelecionado} />
              <GraficoPizza lancamentos={lancamentos} mes={mesSelecionado} temaEscuro={temaEscuro} />
              <GraficoFormaPagamento lancamentos={lancamentos} mes={mesSelecionado} />
              <GraficoLinha
                lancamentos={lancamentos}
                mesSelecionado={mesSelecionado}
                temaEscuro={temaEscuro}
              />
              <RankingGastos lancamentos={lancamentos} mes={mesSelecionado} />
              <UltimosLancamentos lancamentos={lancamentos} mes={mesSelecionado} />
            </motion.div>
          </AnimatePresence>
        </>
      )}

      <Footer
        ultimaAtualizacao={ultimaAtualizacao}
        atualizando={atualizando}
        erroAtualizacao={erroAtualizacao}
        onAtualizar={() => carregarDados({ silencioso: true })}
      />
      <BarraNavegacao paginaAtiva={paginaAtiva} onNavegar={setPaginaAtiva} />
    </div>
  )
}

export default App
