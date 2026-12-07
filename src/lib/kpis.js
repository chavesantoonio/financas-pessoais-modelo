function somarValor(lancamentos) {
  return lancamentos.reduce((total, l) => total + l.Valor, 0)
}

function filtrarPorMes(lancamentos, mes) {
  return lancamentos.filter((l) => l.Mes === mes)
}

export function calcularRenda(lancamentos, mes) {
  return somarValor(
    filtrarPorMes(lancamentos, mes).filter((l) => l.Tipo === 'renda'),
  )
}

export function calcularDespesasFixas(lancamentos, mes) {
  return somarValor(
    filtrarPorMes(lancamentos, mes).filter(
      (l) => l.Tipo === 'despesa' && l.Natureza === 'fixa',
    ),
  )
}

export function calcularDespesasVariaveis(lancamentos, mes) {
  return somarValor(
    filtrarPorMes(lancamentos, mes).filter(
      (l) => l.Tipo === 'despesa' && l.Natureza === 'variavel',
    ),
  )
}

export function calcularSaldo(lancamentos, mes) {
  const renda = calcularRenda(lancamentos, mes)
  const despesas =
    calcularDespesasFixas(lancamentos, mes) +
    calcularDespesasVariaveis(lancamentos, mes)
  return renda - despesas
}

export function calcularPercentualComprometido(lancamentos, mes) {
  const renda = calcularRenda(lancamentos, mes)
  if (renda === 0) return 0
  const despesas =
    calcularDespesasFixas(lancamentos, mes) +
    calcularDespesasVariaveis(lancamentos, mes)
  return (despesas / renda) * 100
}

export function calcularTaxaPoupanca(lancamentos, mes) {
  const renda = calcularRenda(lancamentos, mes)
  if (renda === 0) return 0
  return (calcularSaldo(lancamentos, mes) / renda) * 100
}

/**
 * Agrupa despesas por categoria para o gráfico de pizza.
 * natureza: 'fixa' | 'variavel' | null (null = todas as despesas)
 */
export function agruparPorCategoria(lancamentos, mes, natureza = null) {
  const despesasDoMes = filtrarPorMes(lancamentos, mes).filter(
    (l) => l.Tipo === 'despesa' && (natureza ? l.Natureza === natureza : true),
  )

  const porCategoria = new Map()
  for (const l of despesasDoMes) {
    porCategoria.set(l.Categoria, (porCategoria.get(l.Categoria) ?? 0) + l.Valor)
  }

  return Array.from(porCategoria, ([categoria, valor]) => ({ categoria, valor })).sort(
    (a, b) => b.valor - a.valor,
  )
}

const FORMAS_PAGAMENTO_CONHECIDAS = ['Pix', 'Crédito', 'Débito', 'Dinheiro Físico']

/**
 * Normaliza texto livre da planilha para uma das formas conhecidas (ignora espaços e maiúsculas/minúsculas),
 * garantindo uma única barra por categoria mesmo com pequenas variações de digitação.
 */
function normalizarFormaPagamento(forma) {
  const texto = (forma ?? '').trim()
  const conhecida = FORMAS_PAGAMENTO_CONHECIDAS.find(
    (f) => f.toLowerCase() === texto.toLowerCase(),
  )
  return conhecida ?? texto
}

/**
 * Agrupa despesas por forma de pagamento (Pix, Crédito, Débito, Dinheiro Físico).
 * Sempre inclui as formas conhecidas, mesmo com valor zero, para manter a comparação estável.
 */
export function agruparPorFormaPagamento(lancamentos, mes) {
  const despesasDoMes = filtrarPorMes(lancamentos, mes).filter((l) => l.Tipo === 'despesa')

  const porForma = new Map(FORMAS_PAGAMENTO_CONHECIDAS.map((forma) => [forma, 0]))
  for (const l of despesasDoMes) {
    const forma = normalizarFormaPagamento(l.FormaPagamento)
    if (!forma) continue
    porForma.set(forma, (porForma.get(forma) ?? 0) + l.Valor)
  }

  return Array.from(porForma, ([forma, valor]) => ({ forma, valor })).sort(
    (a, b) => b.valor - a.valor,
  )
}

function diasNoMes(mes) {
  const [ano, mesNum] = mes.split('-').map(Number)
  return new Date(ano, mesNum, 0).getDate()
}

/**
 * Simula o saldo restante da renda do mês, dia a dia: começa no total da renda (dia 0)
 * e vai descontando as despesas conforme elas acontecem, até o fim do mês.
 */
export function agruparSaldoDecrescente(lancamentos, mes) {
  if (!mes) return []

  const renda = calcularRenda(lancamentos, mes)
  const totalDias = diasNoMes(mes)
  const despesasPorDia = Array.from({ length: totalDias }, () => 0)

  for (const l of filtrarPorMes(lancamentos, mes)) {
    if (l.Tipo !== 'despesa') continue
    despesasPorDia[l.Data.getDate() - 1] += l.Valor
  }

  let acumulado = 0
  const pontos = [{ dia: 0, saldo: renda }]
  for (let i = 0; i < totalDias; i += 1) {
    acumulado += despesasPorDia[i]
    pontos.push({ dia: i + 1, saldo: renda - acumulado })
  }

  return pontos
}

export function rankingMaioresGastos(lancamentos, mes, top = 5) {
  return filtrarPorMes(lancamentos, mes)
    .filter((l) => l.Tipo === 'despesa')
    .sort((a, b) => b.Valor - a.Valor)
    .slice(0, top)
}

export function ehRendimento(lancamento) {
  return (lancamento.Nome ?? '').trim().toLocaleLowerCase('pt-BR') === 'rendimentos'
}

export function nomeInstituicao(origem) {
  return (origem ?? '').replace(/^\s*pluggy\s*/i, '').trim() || 'Não informada'
}

export function inicioSemana(data) {
  const inicio = new Date(Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate()))
  inicio.setUTCDate(inicio.getUTCDate() - ((inicio.getUTCDay() + 6) % 7))
  return inicio
}

export function calcularRendimentos(lancamentos, mes, semana = null) {
  const rendimentos = lancamentos.filter(ehRendimento)
  const doMes = semana
    ? rendimentos.filter((l) => l.Data >= semana && l.Data < new Date(semana.getTime() + 7 * 86400000))
    : filtrarPorMes(rendimentos, mes)
  const porOrigem = new Map()
  for (const lancamento of doMes) {
    const origem = nomeInstituicao(lancamento.Origem)
    porOrigem.set(origem, (porOrigem.get(origem) ?? 0) + lancamento.Valor)
  }
  return { total: somarValor(rendimentos), totalMes: somarValor(doMes), quantidade: doMes.length, lancamentos: doMes.sort((a, b) => b.Data - a.Data), porOrigem: Array.from(porOrigem, ([origem, valor]) => ({ origem, valor })).sort((a, b) => b.valor - a.valor) }
}

export function ultimosLancamentos(lancamentos, mes, n = 10) {
  return filtrarPorMes(lancamentos, mes)
    .filter((l) => !ehRendimento(l))
    .sort((a, b) => b.Data.getTime() - a.Data.getTime())
    .slice(0, n)
}

function mesAnterior(mes) {
  const [ano, mesNum] = mes.split('-').map(Number)
  const data = new Date(ano, mesNum - 1 - 1, 1)
  const anoAnterior = data.getFullYear()
  const mesAnteriorNum = String(data.getMonth() + 1).padStart(2, '0')
  return `${anoAnterior}-${mesAnteriorNum}`
}

/**
 * Retorna a variação percentual do saldo em relação ao mês anterior.
 * Retorna null quando não há dados do mês anterior para comparar.
 */
export function compararComMesAnterior(lancamentos, mes) {
  const mesAnt = mesAnterior(mes)
  const temDadosMesAnterior = lancamentos.some((l) => l.Mes === mesAnt)
  if (!temDadosMesAnterior) return null

  const saldoAtual = calcularSaldo(lancamentos, mes)
  const saldoAnterior = calcularSaldo(lancamentos, mesAnt)

  if (saldoAnterior === 0) return null

  return ((saldoAtual - saldoAnterior) / Math.abs(saldoAnterior)) * 100
}
