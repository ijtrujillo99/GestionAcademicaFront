import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  crearHorario,
  editarHorario,
  obtenerHorariosDelCurso,
} from '@/features/ofertaAcademica/api/horarios'
import type { HorarioEscritura } from '@/features/ofertaAcademica/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useHorariosDelCurso(idCurso: number) {
  return useQuery({
    queryKey: clavesConsulta.horariosCurso(idCurso),
    queryFn: () => obtenerHorariosDelCurso(idCurso),
    enabled: idCurso > 0,
  })
}

export function useGuardarHorario(idCurso: number) {
  const queryClient = useQueryClient()

  function invalidar() {
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.cursos })
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.horariosCurso(idCurso) })
    void queryClient.invalidateQueries({ queryKey: clavesConsulta.cursoOfertadoDetalle(idCurso) })
  }

  const crear = useMutation({
    mutationFn: (cuerpo: HorarioEscritura) => crearHorario(idCurso, cuerpo),
    onSuccess: invalidar,
  })

  const editar = useMutation({
    mutationFn: ({ id, cuerpo }: { id: number; cuerpo: HorarioEscritura }) =>
      editarHorario(id, cuerpo),
    onSuccess: invalidar,
  })

  return { crear, editar }
}
