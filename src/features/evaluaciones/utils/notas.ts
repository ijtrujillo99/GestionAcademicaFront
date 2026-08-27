export function formatearPuntaje(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : String(valor)
}

/** null → "—"; 0 → "0". Nunca convertir null a cero. */
export function etiquetaNota(valor: number | null): string {
  if (valor === null) {
    return '—'
  }
  return formatearPuntaje(valor)
}

export function textoNota(valor: number | null): string {
  if (valor === null) {
    return ''
  }
  return formatearPuntaje(valor)
}

export function parsearNota(texto: string): number | null {
  const recortado = texto.trim().replace(',', '.')
  if (recortado === '') {
    return null
  }
  const n = Number(recortado)
  return Number.isFinite(n) ? n : null
}
