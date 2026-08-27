import { useQuery } from '@tanstack/react-query'
import { obtenerClases } from '@/features/asistencia/api/obtenerClases'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useClases(cursoId: number) {
  return useQuery({
    queryKey: clavesConsulta.clases(cursoId),
    queryFn: () => obtenerClases(cursoId),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}
