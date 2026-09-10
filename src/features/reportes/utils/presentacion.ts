import type { FiltroFechasReporte, ReporteCalificacionesFila } from '@/features/reportes/types'

const CLAVES_FIJAS_CALIFICACIONES = new Set([
  'Carnet',
  'Nombre Completo',
  'AcumuladoTotal',
  'EstadoInscripcion',
  'IdEstudiante',
  'IdInscripcion',
])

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
  const orden: string[] = []
  const visto = new Set<string>()
  for (const fila of filas) {
    for (const clave of Object.keys(fila)) {
      if (CLAVES_FIJAS_CALIFICACIONES.has(clave) || visto.has(clave)) {
        continue
      }
      visto.add(clave)
      orden.push(clave)
    }
  }
  return orden
}

function celdaPendiente(valor: string | number | undefined): boolean {
  if (valor === undefined || valor === '') {
    return true
  }
  if (typeof valor === 'string') {
    const texto = valor.trim().toLowerCase()
    return texto === '' || texto === 'sin evaluar'
  }
  return false
}

/** Columnas con al menos una nota cargada. Excluye las que siguen en "sin evaluar". */
export function clavesEvaluacionEvaluadas(filas: Record<string, string | number>[]): string[] {
  return clavesEvaluacion(filas).filter((clave) => filas.some((fila) => !celdaPendiente(fila[clave])))
}

function celdaSinNotaReal(valor: string | number | undefined): boolean {
  if (valor === undefined || valor === '') {
    return true
  }
  if (typeof valor === 'string') {
    const texto = valor.trim().toLowerCase()
    return texto === '' || texto === 'sin evaluar' || texto === '0'
  }
  return valor === 0
}

export function esRetiradaSinNotasReales(
  fila: ReporteCalificacionesFila,
  evaluaciones: string[],
): boolean {
  if (String(fila.EstadoInscripcion) !== 'Retirada') {
    return false
  }

  return evaluaciones.every((clave) => celdaSinNotaReal(fila[clave]))
}

export function etiquetaNulo(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) {
    return '—'
  }
  return String(valor)
}
