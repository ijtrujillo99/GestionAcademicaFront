import { useMutation, useQueryClient } from '@tanstack/react-query'
import { guardarAsistencia } from '@/features/asistencia/api/guardarAsistencia'
import type { AsistenciaCambio } from '@/features/asistencia/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useGuardarAsistencia(claseId: number, cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cambios: AsistenciaCambio[]) => guardarAsistencia(claseId, cambios),
    onSuccess: (lista) => {
      queryClient.setQueryData(clavesConsulta.asistencia(claseId), lista)
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.clases(cursoId) })
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.reportesAsistencia(cursoId) })
    },
  })
}
