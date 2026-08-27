export type ParcialResumen = {
  idParcial: number
  nombre: string
  orden: number
  puntajeMaximo: number
  evaluaciones: number
}

export type EvaluacionDetalle = {
  idEvaluacion: number
  idTipoEvaluacion: number
  nombre: string
  tipo: string | null
  descripcion: string | null
  semana: number | null
  puntajeMaximo: number
  esObligatoria: boolean
  orden: number
}

export type ParcialEvaluaciones = {
  idParcial: number
  nombre: string
  puntajeMaximo: number
  sumaPuntajes: number
  evaluaciones: EvaluacionDetalle[]
}

export type EvaluacionIndividual = {
  idEvaluacion: number
  idParcial: number
  idTipoEvaluacion: number
  nombre: string
  tipo: string | null
  descripcion: string | null
  semana: number | null
  puntajeMaximo: number
  esObligatoria: boolean
  orden: number
}

export type EvaluacionEscritura = {
  idTipoEvaluacion: number
  nombre: string
  descripcion: string | null
  puntajeMaximo: number
  esObligatoria: boolean
  orden: number
  semana: number | null
}

export type TipoEvaluacionOpcion = {
  idTipoEvaluacion: number
  tipo: string
}

export type CalificacionFila = {
  idInscripcion: number
  idEstudiante: number
  carnet: string | null
  nombre: string | null
  esOficial: boolean
  estadoInscripcion: string | null
  puntajeObtenido: number | null
  observacion: string | null
}

export type EvaluacionCalificaciones = {
  idEvaluacion: number
  idParcial: number
  idCursoOfertado: number
  nombre: string | null
  puntajeMaximo: number
  esObligatoria: boolean
  filas: CalificacionFila[]
}

export type CalificacionCambio = {
  idInscripcion: number
  puntajeObtenido: number
  observacion: string | null
}
