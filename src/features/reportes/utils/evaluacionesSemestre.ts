import type { EvaluacionDetalle, ParcialEvaluaciones, ParcialResumen } from '@/features/evaluaciones/types'
import { formatearPuntaje } from '@/features/evaluaciones/utils/notas'
import { etiquetaTipo } from '@/features/evaluaciones/utils/tipos'

export type ParcialDelSemestre = {
  idParcial: number
  nombre: string
  orden: number
  puntajeMaximo: number
  sumaPuntajes: number
  evaluaciones: EvaluacionDetalle[]
}

export type TotalesSemestre = {
  evaluaciones: number
  obligatorias: number
  sumaPuntajes: number
  puntajeMaximo: number
}

export function armarParcialesDelSemestre(
  parciales: ParcialResumen[],
  detalles: ParcialEvaluaciones[],
): ParcialDelSemestre[] {
  return [...parciales]
    .sort((a, b) => a.orden - b.orden || a.idParcial - b.idParcial)
    .map((parcial) => {
      const detalle = detalles.find((item) => item.idParcial === parcial.idParcial)
      const evaluaciones = [...(detalle?.evaluaciones ?? [])].sort(
        (a, b) => a.orden - b.orden || a.idEvaluacion - b.idEvaluacion,
      )
      return {
        idParcial: parcial.idParcial,
        nombre: detalle?.nombre ?? parcial.nombre,
        orden: parcial.orden,
        puntajeMaximo: detalle?.puntajeMaximo ?? parcial.puntajeMaximo,
        sumaPuntajes: detalle?.sumaPuntajes ?? 0,
        evaluaciones,
      }
    })
}

export function totalesSemestre(parciales: ParcialDelSemestre[]): TotalesSemestre {
  return parciales.reduce<TotalesSemestre>(
    (totales, parcial) => ({
      evaluaciones: totales.evaluaciones + parcial.evaluaciones.length,
      obligatorias: totales.obligatorias + contarObligatorias(parcial.evaluaciones),
      sumaPuntajes: totales.sumaPuntajes + parcial.sumaPuntajes,
      puntajeMaximo: totales.puntajeMaximo + parcial.puntajeMaximo,
    }),
    { evaluaciones: 0, obligatorias: 0, sumaPuntajes: 0, puntajeMaximo: 0 },
  )
}

export function contarObligatorias(evaluaciones: EvaluacionDetalle[]): number {
  return evaluaciones.filter((item) => item.esObligatoria).length
}

export function textoCantidadEvaluaciones(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? 'evaluación' : 'evaluaciones'}`
}

export function textoCantidadObligatorias(cantidad: number): string {
  if (cantidad === 0) {
    return 'Ninguna obligatoria'
  }
  return `${cantidad} ${cantidad === 1 ? 'obligatoria' : 'obligatorias'}`
}

export function textoPuntosParcial(suma: number, maximo: number): string {
  return `${formatearPuntaje(suma)} / ${formatearPuntaje(maximo)} puntos`
}

export function textoNumeroSemana(semana: number | null): string {
  return semana === null ? '—' : String(semana)
}

export function textoSemana(semana: number | null): string {
  return semana === null ? '—' : `Semana ${semana}`
}

export function textoTipoEvaluacion(
  evaluacion: Pick<EvaluacionDetalle, 'tipo' | 'idTipoEvaluacion'>,
): string {
  return etiquetaTipo(evaluacion.tipo ?? '', evaluacion.idTipoEvaluacion)
}

export function textoObligatoria(esObligatoria: boolean): string {
  return esObligatoria ? 'Sí' : 'No'
}
