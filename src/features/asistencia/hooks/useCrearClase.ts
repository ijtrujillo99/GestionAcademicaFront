import { useMutation, useQueryClient } from '@tanstack/react-query'
import { crearClase } from '@/features/asistencia/api/crearClase'
import type { CrearClaseCuerpo } from '@/features/asistencia/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCrearClase(cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cuerpo: CrearClaseCuerpo) => crearClase(cursoId, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.clases(cursoId) })
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.reportesAsistencia(cursoId) })
    },
  })
}
