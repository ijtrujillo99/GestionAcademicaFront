import { useMutation, useQueryClient } from '@tanstack/react-query'
import { editarInscripcion } from '@/features/estudiantes/api/editarInscripcion'
import { aplicarCursoInscripciones } from '@/features/estudiantes/hooks/aplicarCursoInscripciones'
import type { EditarInscripcionCuerpo } from '@/features/estudiantes/types'

export function useEditarInscripcion(cursoId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      idInscripcion,
      cuerpo,
    }: {
      idInscripcion: number
      cuerpo: EditarInscripcionCuerpo
    }) => editarInscripcion(idInscripcion, cuerpo),
    onSuccess: (lista) => {
      aplicarCursoInscripciones(queryClient, cursoId, lista)
    },
  })
}
