import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Shell } from '@/app/layout/Shell'
import { AcademicoLayout } from '@/features/academico/layout/AcademicoLayout'
import { AcademicoHubPage } from '@/features/academico/pages/AcademicoHubPage'
import { AsistenciaPage } from '@/features/asistencia/pages/AsistenciaPage'
import { ClasesPage } from '@/features/asistencia/pages/ClasesPage'
import { CursoLayout } from '@/features/cursos/pages/CursoLayout'
import { CursoResumenPage } from '@/features/cursos/pages/CursoResumenPage'
import { CursosPage } from '@/features/cursos/pages/CursosPage'
import { CursoEstudiantesPage } from '@/features/estudiantes/pages/CursoEstudiantesPage'
import { EstudianteDetallePage } from '@/features/estudiantes/pages/EstudianteDetallePage'
import { GestionEstudiantesPage } from '@/features/estudiantes/pages/GestionEstudiantesPage'
import { AsignaturasPage } from '@/features/estructuraAcademica/pages/AsignaturasPage'
import { AreasPage } from '@/features/estructuraAcademica/pages/AreasPage'
import { CarrerasPage } from '@/features/estructuraAcademica/pages/CarrerasPage'
import { PlanAsignaturasPage } from '@/features/estructuraAcademica/pages/PlanAsignaturasPage'
import { PlanesEstudioPage } from '@/features/estructuraAcademica/pages/PlanesEstudioPage'
import { EvaluacionesPage } from '@/features/evaluaciones/pages/EvaluacionesPage'
import { CalificacionesPage } from '@/features/evaluaciones/pages/CalificacionesPage'
import { ParcialEvaluacionesPage } from '@/features/evaluaciones/pages/ParcialEvaluacionesPage'
import { AulasPage } from '@/features/ofertaAcademica/pages/AulasPage'
import { CursosOfertadosPage } from '@/features/ofertaAcademica/pages/CursosOfertadosPage'
import { DocentesPage } from '@/features/ofertaAcademica/pages/DocentesPage'
import { GruposPage } from '@/features/ofertaAcademica/pages/GruposPage'
import { HorariosCursoPage } from '@/features/ofertaAcademica/pages/HorariosCursoPage'
import { PeriodosPage } from '@/features/ofertaAcademica/pages/PeriodosPage'
import { ReportesPage } from '@/features/reportes/pages/ReportesPage'
import { ReporteAsistenciaEstudiantePage } from '@/features/reportes/pages/ReporteAsistenciaEstudiantePage'
import { ReporteAsistenciaSemanalPage } from '@/features/reportes/pages/ReporteAsistenciaSemanalPage'
import { ReporteAsistenciaSesionPage } from '@/features/reportes/pages/ReporteAsistenciaSesionPage'
import { ReporteAcumuladoNotasPage } from '@/features/reportes/pages/ReporteAcumuladoNotasPage'
import { ReporteCalificacionesPage } from '@/features/reportes/pages/ReporteCalificacionesPage'
import { ReporteEvaluacionesSemestrePage } from '@/features/reportes/pages/ReporteEvaluacionesSemestrePage'
import { ReporteSituacionAcademicaPage } from '@/features/reportes/pages/ReporteSituacionAcademicaPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <Navigate to="/cursos" replace /> },
      { path: 'cursos', element: <CursosPage /> },
      {
        path: 'cursos/:cursoId',
        element: <CursoLayout />,
        children: [
          { index: true, element: <CursoResumenPage /> },
          { path: 'clases', element: <ClasesPage /> },
          { path: 'clases/:claseId', element: <AsistenciaPage /> },
          { path: 'estudiantes', element: <CursoEstudiantesPage /> },
          { path: 'evaluaciones', element: <EvaluacionesPage /> },
          { path: 'evaluaciones/parcial/:parcialId', element: <ParcialEvaluacionesPage /> },
          { path: 'evaluaciones/:evaluacionId/calificaciones', element: <CalificacionesPage /> },
          { path: 'reportes', element: <ReportesPage /> },
          { path: 'reportes/asistencia-estudiante', element: <ReporteAsistenciaEstudiantePage /> },
          { path: 'reportes/asistencia-sesion', element: <ReporteAsistenciaSesionPage /> },
          { path: 'reportes/asistencia-semanal', element: <ReporteAsistenciaSemanalPage /> },
          { path: 'reportes/calificaciones', element: <ReporteCalificacionesPage /> },
          { path: 'reportes/evaluaciones-semestre', element: <ReporteEvaluacionesSemestrePage /> },
          { path: 'reportes/acumulado-notas', element: <ReporteAcumuladoNotasPage /> },
          { path: 'reportes/situacion-academica', element: <ReporteSituacionAcademicaPage /> },
        ],
      },
      { path: 'estudiantes', element: <GestionEstudiantesPage /> },
      { path: 'estudiantes/:estudianteId', element: <EstudianteDetallePage /> },
      {
        path: 'academico',
        element: <AcademicoLayout />,
        children: [
          { index: true, element: <AcademicoHubPage /> },
          { path: 'areas', element: <AreasPage /> },
          { path: 'carreras', element: <CarrerasPage /> },
          { path: 'planes-estudio', element: <PlanesEstudioPage /> },
          { path: 'planes-estudio/:planId/asignaturas', element: <PlanAsignaturasPage /> },
          { path: 'asignaturas', element: <AsignaturasPage /> },
          { path: 'periodos', element: <PeriodosPage /> },
          { path: 'grupos', element: <GruposPage /> },
          { path: 'aulas', element: <AulasPage /> },
          { path: 'docentes', element: <DocentesPage /> },
          { path: 'cursos-ofertados', element: <CursosOfertadosPage /> },
          { path: 'cursos-ofertados/:cursoId/horarios', element: <HorariosCursoPage /> },
        ],
      },
    ],
  },
])
