import { useQuery } from '@tanstack/react-query'
import { obtenerInscripciones } from '@/features/estudiantes/api/obtenerInscripciones'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useInscripciones(cursoId: number) {
  return useQuery({
    queryKey: clavesConsulta.inscripciones(cursoId),
    queryFn: () => obtenerInscripciones(cursoId),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}
