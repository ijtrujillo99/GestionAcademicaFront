import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  agregarAsignaturaAlPlan,
  editarAsignaturaDelPlan,
  obtenerAsignaturasDelPlan,
} from '@/features/estructuraAcademica/api/planDetalle'
import type { PlanDetalleEscritura } from '@/features/estructuraAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useAsignaturasDelPlan(idPlan: number) {
  return useQuery({
    queryKey: clavesConsulta.planAsignaturas(idPlan),
    queryFn: () => obtenerAsignaturasDelPlan(idPlan),
    enabled: idPlan > 0,
  })
}

export function useGuardarAsignaturaDelPlan(idPlan: number) {
  const queryClient = useQueryClient()

  function invalidar() {
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.planAsignaturas(idPlan) })
  }

  const crear = useMutation({
    mutationFn: (cuerpo: PlanDetalleEscritura) => agregarAsignaturaAlPlan(idPlan, cuerpo),
    onSuccess: invalidar,
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: PlanDetalleEscritura }) =>
      editarAsignaturaDelPlan(id, cuerpo),
    onSuccess: invalidar,
  })

  return { crear, editar }
}
