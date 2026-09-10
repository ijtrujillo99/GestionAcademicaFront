import type { EstadoAsistencia, FiltroEstadoAsistencia } from '@/features/asistencia/types'

const PLURALES_ESTADO: Record<string, string> = {
  Presente: 'Presentes',
  Ausente: 'Ausentes',
  Tardanza: 'Tardanzas',
  Justificado: 'Justificados',
}

export function nombreEstadoAsistencia(
  idEstado: number | null | undefined,
  estados: EstadoAsistencia[],
): string {
  if (idEstado == null) {
    return 'Sin registro'
  }
  return estados.find((estado) => estado.idEstadoAsistencia === idEstado)?.nombre ?? 'Sin registro'
}

export function coincideFiltroEstado(
  idEstado: number | null | undefined,
  filtro: FiltroEstadoAsistencia,
): boolean {
  if (filtro === 'todos') {
    return true
  }
  if (filtro === 'sin-registro') {
    return idEstado == null
  }
  return idEstado === Number(filtro)
}

export function etiquetaCantidadEstado(nombre: string): string {
  return PLURALES_ESTADO[nombre] ?? nombre
}

export function etiquetaFiltroAsistencia(
  filtro: FiltroEstadoAsistencia,
  estados: EstadoAsistencia[],
): string {
  if (filtro === 'todos') {
    return 'Todos'
  }
  if (filtro === 'sin-registro') {
    return 'Sin registro'
  }
  const estado = estados.find((item) => String(item.idEstadoAsistencia) === filtro)
  return etiquetaCantidadEstado(estado?.nombre ?? 'Estudiantes')
}

export function conteosPorEstado(estadosFila: string[]): Map<string, number> {
  const conteos = new Map<string, number>()
  for (const estado of estadosFila) {
    conteos.set(estado, (conteos.get(estado) ?? 0) + 1)
  }
  return conteos
}
