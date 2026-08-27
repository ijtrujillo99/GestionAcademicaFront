import { api } from '@/shared/api/client'
import type { CursoInscripciones } from '@/features/estudiantes/types'

export function obtenerInscripciones(cursoId: number) {
  return api.get<CursoInscripciones>(`/api/cursos-ofertados/${cursoId}/inscripciones`)
}
