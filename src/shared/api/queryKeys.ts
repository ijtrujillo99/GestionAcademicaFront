export const clavesConsulta = {
  salud: ['salud'] as const,
  cursos: ['cursos'] as const,
  clases: (cursoId: number) => ['cursos', cursoId, 'clases'] as const,
  asistencia: (claseId: number) => ['clases', claseId, 'asistencias'] as const,
  inscripciones: (cursoId: number) => ['cursos', cursoId, 'inscripciones'] as const,
  estudiantesLista: ['estudiantes', 'lista'] as const,
  estudiante: (id: number) => ['estudiantes', 'detalle', id] as const,
  areas: ['academico', 'areas'] as const,
  carreras: ['academico', 'carreras'] as const,
  asignaturas: ['academico', 'asignaturas'] as const,
  planesPorCarrera: (idCarrera: number) => ['academico', 'carreras', idCarrera, 'planes'] as const,
  plan: (id: number) => ['academico', 'planes', id] as const,
  planAsignaturas: (idPlan: number) => ['academico', 'planes', idPlan, 'asignaturas'] as const,
  periodos: ['academico', 'periodos'] as const,
  grupos: ['academico', 'grupos'] as const,
  aulas: ['academico', 'aulas'] as const,
  docentes: ['academico', 'docentes'] as const,
  cursoOfertadoDetalle: (id: number) => ['academico', 'cursos-ofertados', id] as const,
  horariosCurso: (id: number) => ['academico', 'cursos-ofertados', id, 'horarios'] as const,
  parciales: (cursoId: number) => ['cursos', cursoId, 'parciales'] as const,
  parcialEvaluaciones: (parcialId: number) => ['parciales', parcialId, 'evaluaciones'] as const,
  evaluacion: (id: number) => ['evaluaciones', id] as const,
  calificaciones: (evaluacionId: number) => ['evaluaciones', evaluacionId, 'calificaciones'] as const,
  reporteCalificaciones: (cursoId: number) =>
    ['cursos', cursoId, 'reportes', 'calificaciones'] as const,
  reporteSituacion: (cursoId: number) =>
    ['cursos', cursoId, 'reportes', 'situacion-academica'] as const,
  reportesAsistencia: (cursoId: number) => ['cursos', cursoId, 'reportes', 'asistencia'] as const,
  reporteAsistenciaEstudiante: (cursoId: number, fechaDesde = '', fechaHasta = '') =>
    ['cursos', cursoId, 'reportes', 'asistencia', 'estudiante', fechaDesde, fechaHasta] as const,
  reporteAsistenciaSesion: (cursoId: number, fechaDesde = '', fechaHasta = '') =>
    ['cursos', cursoId, 'reportes', 'asistencia', 'sesion', fechaDesde, fechaHasta] as const,
  reporteAsistenciaSemanal: (cursoId: number, fechaDesde = '', fechaHasta = '') =>
    ['cursos', cursoId, 'reportes', 'asistencia', 'semanal', fechaDesde, fechaHasta] as const,
  reporteAcumuladoNotas: (
    cursoId: number,
    incluirAcumuladoParcialI: boolean,
    incluirExamenParcialI: boolean,
    incluirAcumuladoParcialII: boolean,
    incluirExamenParcialII: boolean,
  ) =>
    [
      'cursos',
      cursoId,
      'reportes',
      'acumulado-notas',
      incluirAcumuladoParcialI,
      incluirExamenParcialI,
      incluirAcumuladoParcialII,
      incluirExamenParcialII,
    ] as const,
}
