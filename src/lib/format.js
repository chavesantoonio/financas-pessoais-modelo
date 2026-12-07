const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const formatadorCompacto = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

export function formatarMoeda(valor) {
  const numero = valor ?? 0
  const absoluto = Math.abs(numero)

  if (absoluto >= 1_000_000) {
    return `R$ ${formatadorCompacto.format(numero / 1_000_000)}M`
  }

  if (absoluto >= 1_000) {
    return `R$ ${formatadorCompacto.format(numero / 1_000)}K`
  }

  return formatadorMoeda.format(numero)
}

const NOMES_MES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export function formatarMesLabel(mes) {
  if (!mes) return ''
  const [ano, mesNum] = mes.split('-').map(Number)
  return `${NOMES_MES[mesNum - 1]} ${ano}`
}

export function formatarMesCurto(mes) {
  if (!mes) return ''
  const [, mesNum] = mes.split('-').map(Number)
  return NOMES_MES[mesNum - 1].slice(0, 3)
}

export function formatarDataCurta(data) {
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}
