import { useQuery } from '@tanstack/react-query'
import { obtenerEstudiante } from '@/features/estudiantes/api/obtenerEstudiante'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useEstudiante(id: number) {
  return useQuery({
    queryKey: clavesConsulta.estudiante(id),
    queryFn: () => obtenerEstudiante(id),
    enabled: Number.isFinite(id) && id > 0,
  })
}
