export type ClaseResumen = {
  idClase: number
  fecha: string
  tema: string | null
  asistenciasRegistradas: number
}

export type EstadoAsistencia = {
  idEstadoAsistencia: number
  nombre: string
}

export type FiltroEstadoAsistencia = 'todos' | 'sin-registro' | string

export type AsistenciaFila = {
  idInscripcion: number
  idEstudiante: number
  carnet: string
  nombre: string
  sexo: string
  esOficial: boolean
  estadoInscripcion: string
  idEstadoAsistencia: number | null
  estadoAsistencia: string | null
  observacion: string | null
}

export type ClaseAsistencia = {
  idClase: number
  idCursoOfertado: number
  fecha: string
  tema: string | null
  estados: EstadoAsistencia[]
  filas: AsistenciaFila[]
}

export type AsistenciaCambio = {
  idInscripcion: number
  idEstadoAsistencia: number
  observacion?: string | null
}

export type CrearClaseCuerpo = {
  fecha: string
  tema: string | null
  descripcion: string | null
}

export type EditarClaseCuerpo = {
  tema: string | null
  descripcion: string | null
}
