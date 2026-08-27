import { api } from '@/shared/api/client'
import type { ClaseResumen, EditarClaseCuerpo } from '@/features/asistencia/types'

export function editarClase(claseId: number, cuerpo: EditarClaseCuerpo) {
  return api.put<ClaseResumen>(`/api/clases/${claseId}`, cuerpo)
}
