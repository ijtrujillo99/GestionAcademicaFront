import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearArea, editarArea, obtenerAreas } from '@/features/estructuraAcademica/api/areas'
import type { AreaEscritura } from '@/features/estructuraAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useAreas() {
  return useQuery({
    queryKey: clavesConsulta.areas,
    queryFn: obtenerAreas,
  })
}

export function useGuardarArea() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: AreaEscritura) => crearArea(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.areas })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: AreaEscritura }) => editarArea(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.areas })
    },
  })

  return { crear, editar }
}
