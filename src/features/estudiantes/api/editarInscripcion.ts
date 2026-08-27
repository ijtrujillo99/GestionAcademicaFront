import { api } from '@/shared/api/client'
import type { CursoInscripciones, EditarInscripcionCuerpo } from '@/features/estudiantes/types'

export function editarInscripcion(idInscripcion: number, cuerpo: EditarInscripcionCuerpo) {
  return api.put<CursoInscripciones>(`/api/inscripciones/${idInscripcion}`, cuerpo)
}
