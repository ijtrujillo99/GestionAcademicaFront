import { useMutation, useQueryClient } from '@tanstack/react-query'
import { editarClase } from '@/features/asistencia/api/editarClase'
import type { ClaseAsistencia, ClaseResumen } from '@/features/asistencia/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useEditarClase(cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ claseId, tema }: { claseId: number; tema: string | null }) =>
      editarClase(claseId, { tema, descripcion: null }),
    onSuccess: (clase) => {
      queryClient.setQueryData(
        clavesConsulta.clases(cursoId),
        (actual: ClaseResumen[] | undefined) =>
          actual?.map((item) => (item.idClase === clase.idClase ? clase : item)),
      )
      queryClient.setQueryData(
        clavesConsulta.asistencia(clase.idClase),
        (actual: ClaseAsistencia | undefined) =>
          actual ? { ...actual, tema: clase.tema } : actual,
      )
    },
  })
}
