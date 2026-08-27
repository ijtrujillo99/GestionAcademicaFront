import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearPeriodo,
  editarPeriodo,
  obtenerPeriodos,
} from '@/features/ofertaAcademica/api/periodos'
import type { PeriodoEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function usePeriodos() {
  return useQuery({
    queryKey: clavesConsulta.periodos,
    queryFn: obtenerPeriodos,
  })
}

export function useGuardarPeriodo() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: PeriodoEscritura) => crearPeriodo(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.periodos })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: PeriodoEscritura }) =>
      editarPeriodo(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.periodos })
    },
  })

  return { crear, editar }
}
