export const CATEGORIAS_CONHECIDAS = [
  'Moradia',
  'Alimentação',
  'Utilidades',
  'Telefonia',
  'Assinaturas',
  'Transporte',
  'Saúde',
  'Educação',
  'Financeiro',
  'Aluguel',
  'Outros',
]

/**
 * Gera uma cor saturada e vívida por categoria, distribuída no círculo de matizes.
 * Categorias fora da lista conhecida caem em um matiz determinístico próprio.
 */
export function corCategoria(categoria) {
  const indiceConhecido = CATEGORIAS_CONHECIDAS.indexOf(categoria)

  if (indiceConhecido >= 0) {
    const hue = (indiceConhecido * 360) / CATEGORIAS_CONHECIDAS.length
    return `hsl(${hue}deg 85% 55%)`
  }

  let hash = 0
  for (let i = 0; i < categoria.length; i += 1) {
    hash = (hash * 31 + categoria.charCodeAt(i)) % 360
  }
  return `hsl(${hash}deg 85% 55%)`
}
