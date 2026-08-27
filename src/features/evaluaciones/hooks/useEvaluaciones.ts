import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearEvaluacion,
  editarEvaluacion,
  obtenerEvaluacion,
} from '@/features/evaluaciones/api/evaluaciones'
import type { EvaluacionEscritura } from '@/features/evaluaciones/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useEvaluacion(idEvaluacion: number, habilitado = true) {
  return useQuery({
    queryKey: clavesConsulta.evaluacion(idEvaluacion),
    queryFn: () => obtenerEvaluacion(idEvaluacion),
    enabled: habilitado && Number.isFinite(idEvaluacion) && idEvaluacion > 0,
  })
}

export function useCrearEvaluacion(cursoId: number, parcialId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cuerpo: EvaluacionEscritura) => crearEvaluacion(parcialId, cuerpo),
    onSuccess: (parcial) => {
      queryClient.setQueryData(clavesConsulta.parcialEvaluaciones(parcialId), parcial)
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.parciales(cursoId) })
    },
  })
}

export function useActualizarEvaluacion(cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: EvaluacionEscritura }) =>
      editarEvaluacion(id, cuerpo),
    onSuccess: (parcial, variables) => {
      queryClient.setQueryData(clavesConsulta.parcialEvaluaciones(parcial.idParcial), parcial)
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.evaluacion(variables.id) })
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.parciales(cursoId) })
    },
  })
}
