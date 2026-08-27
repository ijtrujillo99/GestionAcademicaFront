import { useMutation, useQueryClient } from '@tanstack/react-query'
import { crearEstudiante } from '@/features/estudiantes/api/crearEstudiante'
import type { CrearEstudianteCuerpo } from '@/features/estudiantes/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCrearEstudiante() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cuerpo: CrearEstudianteCuerpo) => crearEstudiante(cuerpo),
    onSuccess: (estudiante) => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.estudiantesLista })
      queryClient.setQueryData(clavesConsulta.estudiante(estudiante.idEstudiante), estudiante)
    },
  })
}
