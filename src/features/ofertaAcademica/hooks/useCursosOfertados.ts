import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearCursoOfertado,
  editarCursoOfertado,
  obtenerCursoOfertado,
} from '@/features/ofertaAcademica/api/cursosOfertados'
import type { CursoOfertadoEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCursoOfertadoDetalle(id: number, habilitado = true) {
  return useQuery({
    queryKey: clavesConsulta.cursoOfertadoDetalle(id),
    queryFn: () => obtenerCursoOfertado(id),
    enabled: habilitado && id > 0,
  })
}

export function useGuardarCursoOfertado() {
  const queryClient = useQueryClient()

  function invalidar(id?: number) {
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.cursos })
    if (id) {
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.cursoOfertadoDetalle(id) })
      void queryClient.invalidateQueries({ queryKey: clavesConsulta.horariosCurso(id) })
    }
  }

  const crear = useMutation({
    mutationFn: (cuerpo: CursoOfertadoEscritura) => crearCursoOfertado(cuerpo),
    onSuccess: (datos) => invalidar(datos?.idCursoOfertado),
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: CursoOfertadoEscritura }) =>
      editarCursoOfertado(id, cuerpo),
    onSuccess: (_datos, variables) => invalidar(variables.id),
  })

  return { crear, editar }
}
