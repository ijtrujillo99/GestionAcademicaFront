export type EstadoInscripcion = {
  idEstadoInscripcion: number
  nombre: string
}

export type InscripcionFila = {
  idInscripcion: number
  idEstudiante: number
  carnet: string
  nombre: string
  sexo: string
  idEstadoInscripcion: number
  estado: string
  esOficial: boolean
  fechaInicio: string
  fechaRetiro: string | null
  observacion: string | null
}

export type CursoInscripciones = {
  idCursoOfertado: number
  estados: EstadoInscripcion[]
  filas: InscripcionFila[]
}

export type Estudiante = {
  idEstudiante: number
  carnet: string
  codigoPersona: string | null
  nombre: string
  sexo: string
  correo: string | null
  telefono: string | null
  fechaNacimiento: string | null
  activo: boolean
}

export type EditarInscripcionCuerpo = {
  idEstadoInscripcion: number
  esOficial: boolean
  observacion: string | null
}

export type CrearInscripcionCuerpo = {
  idEstudiante: number
  esOficial?: boolean
  idEstadoInscripcion?: number
  observacion?: string | null
}

export type CrearEstudianteCuerpo = {
  carnet: string
  codigoPersona: string | null
  nombre: string
  sexo: string
  correo: string | null
  telefono: string | null
  fechaNacimiento: string | null
  activo: boolean
}
