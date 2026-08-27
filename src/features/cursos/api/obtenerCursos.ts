import { api } from '@/shared/api/client'
import type { CursoOfertadoResumen } from '@/features/cursos/types'

export function obtenerCursos() {
  return api.get<CursoOfertadoResumen[]>('/api/cursos-ofertados')
}
