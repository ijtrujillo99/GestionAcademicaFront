import { api } from '@/shared/api/client'
import { rutaConConsulta, type PagedResult } from '@/shared/api/paged'
import type { Estudiante } from '@/features/estudiantes/types'

export function buscarEstudiantes(params: { page: number; pageSize: number; q?: string }) {
  return api.get<PagedResult<Estudiante>>(
    rutaConConsulta('/api/estudiantes', {
      page: params.page,
      pageSize: params.pageSize,
      q: params.q?.trim() || undefined,
    }),
  )
}
