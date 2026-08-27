import { api } from '@/shared/api/client'
import type {
  EvaluacionEscritura,
  EvaluacionIndividual,
  ParcialEvaluaciones,
} from '@/features/evaluaciones/types'

function normalizarParcial(datos: ParcialEvaluaciones): ParcialEvaluaciones {
  return {
    ...datos,
    evaluaciones: datos.evaluaciones ?? [],
  }
}

export async function obtenerEvaluacionesDelParcial(idParcial: number) {
  const datos = await api.get<ParcialEvaluaciones>(`/api/parciales/${idParcial}/evaluaciones`)
  return normalizarParcial(datos)
}

export async function crearEvaluacion(idParcial: number, cuerpo: EvaluacionEscritura) {
  const datos = await api.post<ParcialEvaluaciones>(
    `/api/parciales/${idParcial}/evaluaciones`,
    cuerpo,
  )
  return normalizarParcial(datos)
}

export function obtenerEvaluacion(idEvaluacion: number) {
  return api.get<EvaluacionIndividual>(`/api/evaluaciones/${idEvaluacion}`)
}

export async function editarEvaluacion(idEvaluacion: number, cuerpo: EvaluacionEscritura) {
  const datos = await api.put<ParcialEvaluaciones>(`/api/evaluaciones/${idEvaluacion}`, cuerpo)
  return normalizarParcial(datos)
}
