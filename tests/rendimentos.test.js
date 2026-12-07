import test from 'node:test'
import assert from 'node:assert/strict'
import { calcularRendimentos, inicioSemana, ultimosLancamentos } from '../src/lib/kpis.js'

const lancamentos = [
  { Nome: 'Rendimentos', Mes: '2026-12', Valor: 12.5, Origem: 'Banco A', Data: new Date('2026-12-03') },
  { Nome: ' rendimentos ', Mes: '2026-12', Valor: 2, Origem: 'Banco A', Data: new Date('2026-12-02') },
  { Nome: 'Rendimentos', Mes: '2026-11', Valor: 3, Origem: 'Banco B', Data: new Date('2026-11-01') },
  { Nome: 'Pix recebido', Mes: '2026-12', Valor: 100, Origem: 'Banco A', Data: new Date('2026-12-01') },
]

test('resume rendimentos por mês, origem e histórico', () => {
  assert.deepEqual(calcularRendimentos(lancamentos, '2026-12'), {
    total: 17.5, totalMes: 14.5, quantidade: 2, lancamentos: lancamentos.slice(0, 2), porOrigem: [{ origem: 'Banco A', valor: 14.5 }],
  })
  assert.equal(calcularRendimentos(lancamentos, '2027-01').totalMes, 0)
})

test('exclui rendimentos antes de limitar os últimos lançamentos', () => {
  assert.deepEqual(ultimosLancamentos(lancamentos, '2026-12', 1).map((l) => l.Nome), ['Pix recebido'])
})

test('agrupa os rendimentos pelo nome da instituição sem o prefixo da plataforma', () => {
  const dados = [
    { ...lancamentos[0], Origem: 'Pluggy Banco A' },
    { ...lancamentos[1], Origem: 'Banco A' },
    { ...lancamentos[1], Origem: 'Pluggy Banco B' },
  ]
  assert.deepEqual(calcularRendimentos(dados, '2026-12').porOrigem, [
    { origem: 'Banco A', valor: 14.5 },
    { origem: 'Banco B', valor: 2 },
  ])
})

test('semana de segunda a domingo inclui lançamentos de meses diferentes', () => {
  const dados = [
    { ...lancamentos[0], Data: new Date('2026-11-30'), Mes: '2026-11', Valor: 1 },
    { ...lancamentos[0], Data: new Date('2026-12-06'), Valor: 2 },
    { ...lancamentos[0], Data: new Date('2026-12-07'), Valor: 4 },
  ]
  const semana = inicioSemana(new Date('2026-12-03'))
  assert.equal(semana.toISOString(), '2026-11-30T00:00:00.000Z')
  const resumo = calcularRendimentos(dados, '2026-12', semana)
  assert.equal(resumo.totalMes, 3)
  assert.equal(resumo.quantidade, 2)
  assert.equal(resumo.total, 7)
})
