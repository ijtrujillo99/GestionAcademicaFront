import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'
import { descargarExcel, type ColumnaExcel } from '@/features/reportes/utils/exportarExcel'
import { clavesEvaluacion } from '@/features/reportes/utils/presentacion'

export function exportarCalificacionesExcel(
  filas: ReporteCalificacionesFila[],
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>,
) {
  const dinamicas = clavesEvaluacion(filas)
  const columnas: ColumnaExcel[] = [
    { clave: 'Carnet', encabezado: 'Carnet', tipo: 'texto' },
    { clave: 'Nombre Completo', encabezado: 'Nombre Completo', tipo: 'texto' },
    ...dinamicas.map((clave) => ({ clave, encabezado: clave, tipo: 'auto' as const })),
    { clave: 'AcumuladoTotal', encabezado: 'Acumulado', tipo: 'numero' },
  ]

  const partesNombre = ['Calificaciones', curso?.asignatura, curso?.grupo].filter(Boolean)

  return descargarExcel({
    filas,
    columnas,
    nombreHoja: 'Calificaciones',
    nombreArchivo: partesNombre.join('_'),
    meta: {
      titulo: 'Reporte de calificaciones',
      filas: [
        ['Curso', curso?.asignatura ?? ''],
        ['Carrera', curso?.carrera ?? ''],
        ['Grupo', curso?.grupo ?? ''],
        ['Docente', curso?.docente ?? ''],
        ['Fecha de exportación', new Date().toLocaleDateString('es-NI')],
      ],
    },
  })
}
