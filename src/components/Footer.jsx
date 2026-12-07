import { RefreshCw } from 'lucide-react'

function formatarHorario(data) {
  if (!data) return '—'
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function Footer({ ultimaAtualizacao, atualizando, onAtualizar, erroAtualizacao }) {
  return (
    <footer className="flex flex-col items-center gap-2 pt-2 pb-4">
      <button
        type="button"
        onClick={onAtualizar}
        disabled={atualizando}
        className="flex items-center gap-2 border-[3px] border-ink rounded bg-white shadow-brutal px-4 py-2 font-semibold text-sm active:shadow-none disabled:opacity-60"
      >
        <RefreshCw size={16} strokeWidth={3} className={atualizando ? 'animate-spin' : ''} />
        {atualizando ? 'Atualizando…' : 'Atualizar'}
      </button>
      <p className="text-xs text-ink/50">
        Última atualização: {formatarHorario(ultimaAtualizacao)}
      </p>
      {erroAtualizacao && (
        <p className="text-xs text-tijolo font-medium">{erroAtualizacao}</p>
      )}
    </footer>
  )
}

export default Footer
