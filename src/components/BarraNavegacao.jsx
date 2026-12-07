import { LayoutDashboard, PiggyBank } from 'lucide-react'

const itens = [
  { chave: 'dashboard', rotulo: 'Dashboard', Icone: LayoutDashboard },
  { chave: 'investimentos', rotulo: 'Investimentos', Icone: PiggyBank },
]

function BarraNavegacao({ paginaAtiva, onNavegar }) {
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none">
      <div className="pointer-events-auto mx-auto flex max-w-md gap-2 rounded border-[3px] border-ink bg-white p-2 shadow-brutal">
        {itens.map(({ chave, rotulo, Icone }) => {
          const ativo = paginaAtiva === chave
          return (
            <button
              key={chave}
              type="button"
              aria-label={rotulo}
              aria-current={ativo ? 'page' : undefined}
              onClick={() => onNavegar(chave)}
              className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded border-[3px] font-display text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${ativo ? 'border-ink bg-gema text-black' : 'border-transparent bg-white text-ink active:bg-cream'}`}
            >
              <Icone size={21} strokeWidth={2.5} aria-hidden="true" />
              {ativo && <span>{rotulo}</span>}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default BarraNavegacao
