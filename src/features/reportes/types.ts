export type FiltroFechasReporte = {
  fechaDesde?: string
  fechaHasta?: string
}

export type ReporteAsistenciaEstudiante = {
  IdEstudiante: number
  Carnet: string
  Nombre: string
  Sexo: string
  EstadoInscripcion: string
  EsOficial: boolean
  FechaInicio: string
  FechaRetiro: string | null
  SesionesEsperadas: number
  RegistrosAsistencia: number
  Presentes: number
  Ausentes: number
  Tardanzas: number
  Justificados: number
  SesionesSinRegistro: number
  PorcentajeAsistencia: number
}

export type ReporteAsistenciaSesionFila = {
  IdClase: number
  Fecha: string
  EstudiantesConsiderados: number
  TotalAsistencia: number
  Ausentes: number
  Tardanzas: number
  Justificados: number
  SinRegistro: number
  AsistenciaPorcentual: number
}

export type ReporteAsistenciaSexoFila = {
  IdClase: number
  Fecha: string
  MCantidad: number
  MPorcentaje: number
  FCantidad: number
  FPorcentaje: number
}

export type ReporteAsistenciaSesion = {
  sesiones: ReporteAsistenciaSesionFila[]
  porSexo: ReporteAsistenciaSexoFila[]
}

export type ReporteAsistenciaSemanal = {
  Semana: number
  SesionesSegunHorario: number
  SesionesRealizadas: number
  FechasCorrespondientes: string
  PromedioAsistenciaFisica: number
  AsistenciaPorcentual: number
}

export type ReporteCalificacionesFila = {
  Carnet: string
  'Nombre Completo': string
  EstadoInscripcion: string
  IdEstudiante: number
  IdInscripcion: number
  AcumuladoTotal: number
  [key: string]: string | number
}

export type ReporteSituacionAcademica = {
  IdEstudiante: number
  Carnet: string
  'Nombre Completo': string
  EstadoInscripcion: string
  EsOficial: boolean
  ParcialI: number | null
  ParcialII: number | null
  NotaFinal: number | null
  NotaMinimaAprobacion: number
  TotalEvaluaciones: number
  EvaluacionesCalificadas: number
  EvaluacionesPendientes: number
  PuntajeTareaCurso: number | null
  EstadoTareaCurso: string | null
  ResultadoAcademico: string
}
