import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { clavesConsulta } from '@/shared/api/queryKeys'
import type { Salud } from '@/shared/types/salud'

export function useSalud() {
  return useQuery({
    queryKey: clavesConsulta.salud,
    queryFn: () => api.get<Salud>('/api/salud'),
    retry: 1,
    refetchInterval: 60_000,
  })
}
