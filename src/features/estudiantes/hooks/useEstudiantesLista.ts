import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { buscarEstudiantes } from '@/features/estudiantes/api/buscarEstudiantes'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useEstudiantesLista(params: { page: number; pageSize: number; q: string }) {
  return useQuery({
    queryKey: [...clavesConsulta.estudiantesLista, params],
    queryFn: () => buscarEstudiantes(params),
    placeholderData: keepPreviousData,
  })
}
