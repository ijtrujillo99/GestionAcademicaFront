export type HorarioCurso = {
  idHorario: number
  diaSemana: number
  horaInicio: string
  horaFin: string
}

export type CursoOfertadoResumen = {
  idCursoOfertado: number
  asignatura: string
  grupo: string
  idCarrera: number
  carrera: string
  docente: string
  aula: string
  inscripciones: number
  horarios: HorarioCurso[]
}
