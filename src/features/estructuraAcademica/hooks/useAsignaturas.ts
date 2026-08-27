import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearAsignatura,
  editarAsignatura,
  obtenerAsignaturas,
} from '@/features/estructuraAcademica/api/asignaturas'
import type { AsignaturaEscritura } from '@/features/estructuraAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useAsignaturas() {
  return useQuery({
    queryKey: clavesConsulta.asignaturas,
    queryFn: obtenerAsignaturas,
  })
}

export function useGuardarAsignatura() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: AsignaturaEscritura) => crearAsignatura(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.asignaturas })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: AsignaturaEscritura }) =>
      editarAsignatura(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.asignaturas })
    },
  })

  return { crear, editar }
}
