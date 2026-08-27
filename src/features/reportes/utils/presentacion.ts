import type { FiltroFechasReporte } from '@/features/reportes/types'

export function rutaConFechas(base: string, filtros?: FiltroFechasReporte): string {
  const params = new URLSearchParams()
  if (filtros?.fechaDesde) {
    params.set('fechaDesde', filtros.fechaDesde)
  }
  if (filtros?.fechaHasta) {
    params.set('fechaHasta', filtros.fechaHasta)
  }
  const consulta = params.toString()
  return consulta ? `${base}?${consulta}` : base
}

export function filtrosDesdeUrl(searchParams: URLSearchParams) {
  return {
    fechaDesde: searchParams.get('fechaDesde') || undefined,
    fechaHasta: searchParams.get('fechaHasta') || undefined,
  }
}

export function etiquetaPorcentaje(valor: number): string {
  return `${valor} %`
}

export function etiquetaCeldaEvaluacion(valor: string | number | undefined): string {
  if (valor === undefined) {
    return '—'
  }
  if (typeof valor === 'string' && valor.trim().toLowerCase() === 'sin evaluar') {
    return 'Sin evaluar'
  }
  if (valor === 0 || valor === '0') {
    return '0'
  }
  return String(valor)
}

export function clavesEvaluacion(filas: Record<string, string | number>[]): string[] {
  const fijas = new Set(['Carnet', 'Nombre Completo', 'AcumuladoTotal'])
  const orden: string[] = []
  const visto = new Set<string>()
  for (const fila of filas) {
    for (const clave of Object.keys(fila)) {
      if (fijas.has(clave) || visto.has(clave)) {
        continue
      }
      visto.add(clave)
      orden.push(clave)
    }
  }
  return orden
}

export function etiquetaNulo(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) {
    return '—'
  }
  return String(valor)
}
