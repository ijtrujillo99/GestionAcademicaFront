import { useMutation, useQueryClient } from '@tanstack/react-query'
import { editarEstudiante } from '@/features/estudiantes/api/editarEstudiante'
import type { CrearEstudianteCuerpo } from '@/features/estudiantes/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useEditarEstudiante() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: CrearEstudianteCuerpo }) =>
      editarEstudiante(id, cuerpo),
    onSuccess: (estudiante) => {
      queryClient.setQueryData(clavesConsulta.estudiante(estudiante.idEstudiante), estudiante)
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.estudiantesLista })
    },
  })
}
