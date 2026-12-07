import { AlertTriangle } from 'lucide-react'

function ErroCarregamento({ mensagem, onTentarNovamente }) {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="max-w-sm w-full border-[3px] border-ink rounded bg-white shadow-brutal-tijolo px-6 py-8 text-center flex flex-col items-center gap-4">
        <span className="flex items-center justify-center w-14 h-14 rounded-full bg-tijolo border-[3px] border-ink">
          <AlertTriangle size={28} strokeWidth={2.5} className="text-cream" />
        </span>
        <div>
          <p className="font-display font-extrabold text-lg">Não deu pra carregar os dados</p>
          <p className="text-sm text-ink/60 mt-1">{mensagem}</p>
        </div>
        <button
          type="button"
          onClick={onTentarNovamente}
          className="border-[3px] border-ink rounded bg-gema shadow-brutal px-5 py-2.5 font-bold active:shadow-none"
        >
          Tentar de novo
        </button>
      </div>
    </div>
  )
}

export default ErroCarregamento
