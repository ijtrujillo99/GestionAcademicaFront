import { useQuery } from '@tanstack/react-query'
import { obtenerAsistencia } from '@/features/asistencia/api/obtenerAsistencia'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useAsistencia(claseId: number) {
  return useQuery({
    queryKey: clavesConsulta.asistencia(claseId),
    queryFn: () => obtenerAsistencia(claseId),
    enabled: Number.isFinite(claseId) && claseId > 0,
  })
}
