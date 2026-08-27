import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearPlan,
  editarPlan,
  obtenerPlan,
  obtenerPlanesDeCarrera,
} from '@/features/estructuraAcademica/api/planes'
import type { PlanEstudioEscritura } from '@/features/estructuraAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function usePlanesDeCarrera(idCarrera: number) {
  return useQuery({
    queryKey: clavesConsulta.planesPorCarrera(idCarrera),
    queryFn: () => obtenerPlanesDeCarrera(idCarrera),
    enabled: idCarrera > 0,
  })
}

export function usePlan(id: number) {
  return useQuery({
    queryKey: clavesConsulta.plan(id),
    queryFn: () => obtenerPlan(id),
    enabled: id > 0,
  })
}

export function useGuardarPlan(idCarrera: number) {
  const queryClient = useQueryClient()

  function invalidar(idPlan?: number) {
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.planesPorCarrera(idCarrera) })
    if (idPlan) {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.plan(idPlan) })
    }
  }

  const crear = useMutation({
    mutationFn: (cuerpo: PlanEstudioEscritura) => crearPlan(idCarrera, cuerpo),
    onSuccess: () => invalidar(),
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: PlanEstudioEscritura }) =>
      editarPlan(id, cuerpo),
    onSuccess: (_datos, variables) => invalidar(variables.id),
  })

  return { crear, editar }
}
