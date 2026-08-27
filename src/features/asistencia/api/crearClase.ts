import { api } from '@/shared/api/client'
import type { ClaseResumen, CrearClaseCuerpo } from '@/features/asistencia/types'

export function crearClase(cursoId: number, cuerpo: CrearClaseCuerpo) {
  return api.post<ClaseResumen>(`/api/cursos-ofertados/${cursoId}/clases`, cuerpo)
}
