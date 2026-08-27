import { api } from '@/shared/api/client'
import type { CalificacionCambio, EvaluacionCalificaciones } from '@/features/evaluaciones/types'

function normalizarCalificaciones(datos: EvaluacionCalificaciones): EvaluacionCalificaciones {
  return {
    ...datos,
    filas: datos.filas ?? [],
  }
}

export async function obtenerCalificaciones(idEvaluacion: number) {
  const datos = await api.get<EvaluacionCalificaciones>(
    `/api/evaluaciones/${idEvaluacion}/calificaciones`,
  )
  return normalizarCalificaciones(datos)
}

export async function guardarCalificaciones(idEvaluacion: number, cambios: CalificacionCambio[]) {
  const datos = await api.put<EvaluacionCalificaciones>(
    `/api/evaluaciones/${idEvaluacion}/calificaciones`,
    cambios,
  )
  return normalizarCalificaciones(datos)
}
