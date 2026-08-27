export type PeriodoAcademico = {
  idPeriodo: number
  anio: number
  semestre: number
  fechaInicio: string
  fechaFin: string
  activo: boolean
}

export type PeriodoEscritura = {
  anio: number
  semestre: number
  fechaInicio: string
  fechaFin: string
  activo: boolean
}

export type Grupo = {
  idGrupo: number
  idPeriodo: number
  idCarrera: number
  carrera: string | null
  anio: number
  semestre: number
  codigoGrupo: string
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type GrupoEscritura = {
  idPeriodo: number
  idCarrera: number
  codigoGrupo: string
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type Aula = {
  idAula: number
  codigoAula: string
  nombre: string
  capacidad: number
  ubicacion: string | null
  activo: boolean
}

export type AulaEscritura = {
  codigoAula: string
  nombre: string
  capacidad: number
  ubicacion: string | null
  activo: boolean
}

export type Docente = {
  idDocente: number
  nombre: string
  correo: string | null
  telefono: string | null
  activo: boolean
}

export type DocenteEscritura = {
  nombre: string
  correo: string | null
  telefono: string | null
  activo: boolean
}

export type CursoOfertadoDetalle = {
  idCursoOfertado: number
  idAsignatura: number
  asignatura: string | null
  idGrupo: number
  grupo: string | null
  idDocente: number
  docente: string | null
  idAula: number
  aula: string | null
  cupoMaximo: number
  activo: boolean
}

export type CursoOfertadoEscritura = {
  idAsignatura: number
  idGrupo: number
  idDocente: number
  idAula: number
  cupoMaximo: number
  activo: boolean
}

export type Horario = {
  idHorario: number
  diaSemana: number
  horaInicio: string
  horaFin: string
}

export type HorarioEscritura = {
  diaSemana: number
  horaInicio: string
  horaFin: string
}
