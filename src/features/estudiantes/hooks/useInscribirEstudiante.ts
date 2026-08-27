import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inscribirEstudiante } from '@/features/estudiantes/api/inscribirEstudiante'
import { aplicarCursoInscripciones } from '@/features/estudiantes/hooks/aplicarCursoInscripciones'
import type { CrearInscripcionCuerpo } from '@/features/estudiantes/types'

export function useInscribirEstudiante() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      cursoId,
      cuerpo,
    }: {
      cursoId: number
      cuerpo: CrearInscripcionCuerpo
    }) => inscribirEstudiante(cursoId, cuerpo),
    onSuccess: (lista, variables) => {
      aplicarCursoInscripciones(queryClient, variables.cursoId, lista)
    },
  })
}
