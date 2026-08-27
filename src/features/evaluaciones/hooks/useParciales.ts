import { useQueries, useQuery } from '@tanstack/react-query'
import { obtenerEvaluacionesDelParcial } from '@/features/evaluaciones/api/evaluaciones'
import { obtenerParciales } from '@/features/evaluaciones/api/parciales'
import type { ParcialEvaluaciones } from '@/features/evaluaciones/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useParciales(cursoId: number) {
  return useQuery({
    queryKey: clavesConsulta.parciales(cursoId),
    queryFn: () => obtenerParciales(cursoId),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}

export function useParcialEvaluaciones(parcialId: number) {
  return useQuery({
    queryKey: clavesConsulta.parcialEvaluaciones(parcialId),
    queryFn: () => obtenerEvaluacionesDelParcial(parcialId),
    enabled: Number.isFinite(parcialId) && parcialId > 0,
  })
}

export function useParcialesConDetalle(cursoId: number) {
  const parciales = useParciales(cursoId)
  const detalles = useQueries({
    queries: (parciales.data ?? []).map((parcial) => ({
      queryKey: clavesConsulta.parcialEvaluaciones(parcial.idParcial),
      queryFn: () => obtenerEvaluacionesDelParcial(parcial.idParcial),
      enabled: parciales.isSuccess,
    })),
  })

  const pendiente = parciales.isPending || detalles.some((consulta) => consulta.isPending)
  const errorConsulta = detalles.find((consulta) => consulta.isError)
  const error = parciales.error ?? errorConsulta?.error
  const isError = parciales.isError || Boolean(errorConsulta)

  return {
    parciales: parciales.data ?? [],
    detalles: detalles
      .map((consulta) => consulta.data)
      .filter((item): item is ParcialEvaluaciones => item !== undefined),
    isPending: pendiente,
    isError,
    error,
  }
}
