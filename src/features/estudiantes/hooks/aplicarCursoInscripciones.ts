import type { QueryClient } from '@tanstack/react-query'
import type { CursoInscripciones } from '@/features/estudiantes/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function aplicarCursoInscripciones(
  queryClient: QueryClient,
  cursoId: number,
  lista: CursoInscripciones,
) {
  queryClient.setQueryData(clavesConsulta.inscripciones(cursoId), lista)
  void queryClient.invalidateQueries({ queryKey: clavesConsulta.cursos })
  void queryClient.invalidateQueries({ queryKey: ['clases'] })
}
