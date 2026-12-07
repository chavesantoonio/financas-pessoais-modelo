import Papa from 'papaparse'

// Link CSV da sua planilha (variável VITE_SHEET_CSV_URL). Sem ela, o app mostra os dados de exemplo.
export const CSV_URL = import.meta.env?.VITE_SHEET_CSV_URL || '/modelo.csv'

/**
 * Converte valores monetários no formato brasileiro ("R$ 1.000,00", "R$ 70,00")
 * ou números já limpos ("70", "1000.5") para float.
 */
export function parseValorBR(valor) {
  if (typeof valor === 'number') return valor
  if (!valor) return 0

  const limpo = String(valor)
    .replace(/R\$\s?/g, '')
    .trim()

  const temVirgulaDecimal = /,\d{1,2}$/.test(limpo)

  const numerico = temVirgulaDecimal
    ? limpo.replace(/\./g, '').replace(',', '.')
    : limpo.replace(/,/g, '')

  const valorFloat = parseFloat(numerico)
  return Number.isNaN(valorFloat) ? 0 : valorFloat
}

function normalizarLancamento(row) {
  return {
    // Meio-dia local: só "2026-12-01" seria lido como UTC e apareceria um dia antes no Brasil.
    Data: new Date(/^\d{4}-\d{2}-\d{2}$/.test(row.Data) ? `${row.Data}T12:00:00` : row.Data),
    Mes: row.Mes,
    Tipo: row.Tipo,
    Natureza: row.Natureza,
    Categoria: row.Categoria,
    Nome: row.Nome,
    Descricao: row['Descrição'] ?? '',
    Valor: parseValorBR(row.Valor),
    Origem: row.Origem,
    FormaPagamento: row['Forma de Pagamento'] ?? '',
  }
}

/**
 * Busca e parseia os lançamentos da planilha publicada como CSV.
 * Lança erro se a resposta HTTP falhar, para o chamador tratar o estado de erro.
 */
export async function fetchLancamentos() {
  const response = await fetch(CSV_URL, { cache: 'no-store' })

  if (!response.ok) {
    throw new Error(`Falha ao buscar a planilha (HTTP ${response.status})`)
  }

  const csvText = await response.text()

  const { data, errors } = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  })

  if (errors.length > 0) {
    console.warn('Avisos ao parsear CSV:', errors)
  }

  return data
    .filter((row) => row.Data && row.Tipo)
    .map(normalizarLancamento)
}
