import type { ParcialEvaluaciones, TipoEvaluacionOpcion } from '@/features/evaluaciones/types'

export function tiposDesdeParciales(parciales: ParcialEvaluaciones[]): TipoEvaluacionOpcion[] {
  const mapa = new Map<number, string>()
  for (const parcial of parciales) {
    for (const evaluacion of parcial.evaluaciones) {
      if (!mapa.has(evaluacion.idTipoEvaluacion)) {
        mapa.set(evaluacion.idTipoEvaluacion, evaluacion.tipo ?? '')
      }
    }
  }

  return [...mapa.entries()]
    .map(([idTipoEvaluacion, tipo]) => ({ idTipoEvaluacion, tipo }))
    .sort((a, b) => a.tipo.localeCompare(b.tipo, 'es') || a.idTipoEvaluacion - b.idTipoEvaluacion)
}

export function etiquetaTipo(tipo: string, idTipoEvaluacion: number): string {
  const recortado = tipo.trim()
  return recortado || `Tipo ${idTipoEvaluacion}`
}
