import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearGrupo, editarGrupo, obtenerGrupos } from '@/features/ofertaAcademica/api/grupos'
import type { GrupoEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useGrupos() {
  return useQuery({
    queryKey: clavesConsulta.grupos,
    queryFn: obtenerGrupos,
  })
}

export function useGuardarGrupo() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: GrupoEscritura) => crearGrupo(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.grupos })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: GrupoEscritura }) =>
      editarGrupo(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.grupos })
    },
  })

  return { crear, editar }
}
