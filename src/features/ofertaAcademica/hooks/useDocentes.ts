import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { crearDocente, editarDocente, obtenerDocentes } from '@/features/ofertaAcademica/api/docentes'
import type { DocenteEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useDocentes() {
  return useQuery({
    queryKey: clavesConsulta.docentes,
    queryFn: obtenerDocentes,
  })
}

export function useGuardarDocente() {
  const queryClient = useQueryClient()

  const crear = useMutation({
    mutationFn: (cuerpo: DocenteEscritura) => crearDocente(cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.docentes })
    },
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: DocenteEscritura }) =>
      editarDocente(id, cuerpo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.docentes })
    },
  })

  return { crear, editar }
}
