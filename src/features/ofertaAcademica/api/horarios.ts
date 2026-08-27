import { api } from '@/shared/api/client'
import type { Horario, HorarioEscritura } from '@/features/ofertaAcademica/types'

export function obtenerHorariosDelCurso(idCurso: number) {
  return api.get<Horario[]>(`/api/cursos-ofertados/${idCurso}/horarios`)
}

export function crearHorario(idCurso: number, cuerpo: HorarioEscritura) {
  return api.post<Horario>(`/api/cursos-ofertados/${idCurso}/horarios`, cuerpo)
}

export function editarHorario(id: number, cuerpo: HorarioEscritura) {
  return api.put<Horario>(`/api/horarios/${id}`, cuerpo)
}
