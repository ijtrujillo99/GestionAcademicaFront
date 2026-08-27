import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  guardarCalificaciones,
  obtenerCalificaciones,
} from '@/features/evaluaciones/api/calificaciones'
import type { CalificacionCambio } from '@/features/evaluaciones/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCalificaciones(evaluacionId: number) {
  return useQuery({
    queryKey: clavesConsulta.calificaciones(evaluacionId),
    queryFn: () => obtenerCalificaciones(evaluacionId),
    enabled: Number.isFinite(evaluacionId) && evaluacionId > 0,
  })
}

export function useGuardarCalificaciones(evaluacionId: number, cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cambios: CalificacionCambio[]) => guardarCalificaciones(evaluacionId, cambios),
    onSuccess: (datos) => {
      queryClient.setQueryData(clavesConsulta.calificaciones(evaluacionId), datos)
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.reporteCalificaciones(cursoId) })
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.reporteSituacion(cursoId) })
    },
  })
}
