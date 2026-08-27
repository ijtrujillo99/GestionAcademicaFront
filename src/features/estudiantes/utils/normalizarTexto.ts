export function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function coincideBusqueda(texto: string, consulta: string): boolean {
  const q = normalizarTexto(consulta)
  if (!q) {
    return true
  }

  return normalizarTexto(texto).includes(q)
}
