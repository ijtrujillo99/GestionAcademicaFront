import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearAula, editarAula, obtenerAulas } from '@/features/ofertaAcademica/api/aulas'
import type { AulaEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useAulas() {
  return useQuery({
    queryKey: clavesConsulta.aulas,
    queryFn: obtenerAulas,
  })
}

export function useGuardarAula() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: AulaEscritura) => crearAula(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.aulas })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: AulaEscritura }) => editarAula(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.aulas })
    },
  })

  return { crear, editar }
}
