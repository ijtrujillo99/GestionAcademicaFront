import { api } from '@/shared/api/client'
import type { CrearInscripcionCuerpo, CursoInscripciones } from '@/features/estudiantes/types'

export function inscribirEstudiante(cursoId: number, cuerpo: CrearInscripcionCuerpo) {
  return api.post<CursoInscripciones>(
    `/api/cursos-ofertados/${cursoId}/inscripciones`,
    cuerpo,
  )
}
