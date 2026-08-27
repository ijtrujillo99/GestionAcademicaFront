import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearCarrera, editarCarrera, obtenerCarreras } from '@/features/estructuraAcademica/api/carreras'
import type { CarreraEscritura } from '@/features/estructuraAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCarreras() {
  return useQuery({
    queryKey: clavesConsulta.carreras,
    queryFn: obtenerCarreras,
  })
}

export function useGuardarCarrera() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: CarreraEscritura) => crearCarrera(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.carreras })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: CarreraEscritura }) =>
      editarCarrera(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.carreras })
    },
  })

  return { crear, editar }
}
