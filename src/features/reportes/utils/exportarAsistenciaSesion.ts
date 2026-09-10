import type { Worksheet } from 'exceljs'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type {
  FiltroFechasReporte,
  ReporteAsistenciaSesionFila,
  ReporteAsistenciaSexoFila,
} from '@/features/reportes/types'
import { descargarBufferExcel, nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { fechaCorta } from '@/shared/utils/fechas'

const COLOR_ENCABEZADO = 'FF1F497D'
const COLOR_ACENTO = 'FF4F81BD'
const FILA_TABLA = 5

function pintarTitulo(hoja: Worksheet, titulo: string, columnas: number) {
  hoja.mergeCells(1, 1, 1, columnas)
  const celda = hoja.getCell(1, 1)
  celda.value = titulo
  celda.font = { name: 'Calibri', size: 15, bold: true, color: { argb: COLOR_ENCABEZADO } }
  celda.alignment = { horizontal: 'center', vertical: 'middle' }
  for (let col = 1; col <= columnas; col += 1) {
    hoja.getCell(1, col).border = {
      bottom: { style: 'thick', color: { argb: COLOR_ACENTO } },
    }
  }
  hoja.getRow(1).height = 20
}

function pintarMeta(hoja: Worksheet, fila: number, pares: [string, string | number][]) {
  pares
    .filter(([, valor]) => valor !== '')
    .forEach(([etiqueta, valor], indice) => {
      const colEtiqueta = indice * 2 + 1
      const celdaEtiqueta = hoja.getCell(fila, colEtiqueta)
      const celdaValor = hoja.getCell(fila, colEtiqueta + 1)
      celdaEtiqueta.value = etiqueta
      celdaValor.value = valor
      celdaEtiqueta.font = { name: 'Calibri', size: 11, bold: true, color: { argb: COLOR_ENCABEZADO } }
      celdaValor.font = { name: 'Calibri', size: 11, color: { argb: COLOR_ENCABEZADO } }
    })
  hoja.getRow(fila).height = 17
}

function anchoColumna(encabezado: string, filas: (string | number)[][], indice: number): number {
  let maximo = encabezado.length
  for (const fila of filas) {
    const largo = String(fila[indice] ?? '').length
    if (largo > maximo) {
      maximo = largo
    }
  }
  return Math.min(36, Math.max(12, maximo + 2))
}

function pintarHoja({
  hoja,
  titulo,
  nombreTabla,
  encabezados,
  filas,
  metaCurso,
  metaPeriodo,
}: {
  hoja: Worksheet
  titulo: string
  nombreTabla: string
  encabezados: string[]
  filas: (string | number)[][]
  metaCurso: [string, string][]
  metaPeriodo: [string, string][]
}) {
  const columnasTitulo = Math.max(encabezados.length, 8)
  pintarTitulo(hoja, titulo, columnasTitulo)
  pintarMeta(hoja, 2, metaCurso)
  pintarMeta(hoja, 3, metaPeriodo)

  if (filas.length === 0) {
    hoja.getCell(FILA_TABLA, 1).value = 'No hay datos para el período seleccionado.'
    hoja.getCell(FILA_TABLA, 1).font = { name: 'Calibri', size: 11, italic: true }
    return
  }

  hoja.addTable({
    name: nombreTabla,
    ref: `A${FILA_TABLA}`,
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleLight9',
      showRowStripes: true,
      showColumnStripes: false,
    },
    columns: encabezados.map((nombre) => ({ name: nombre, filterButton: true })),
    rows: filas,
  })

  const filaEncabezado = hoja.getRow(FILA_TABLA)
  filaEncabezado.height = 18
  filaEncabezado.eachCell((celda) => {
    celda.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
  })

  encabezados.forEach((encabezado, indice) => {
    hoja.getColumn(indice + 1).width = anchoColumna(encabezado, filas, indice)
  })
}

export async function exportarAsistenciaSesionExcel({
  sesiones,
  porSexo,
  curso,
  filtros,
}: {
  sesiones: ReporteAsistenciaSesionFila[]
  porSexo: ReporteAsistenciaSexoFila[]
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>
  filtros?: FiltroFechasReporte
}) {
  const ExcelJS = (await import('exceljs')).default
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Gestión Académica'
  libro.created = new Date()

  const metaCurso: [string, string][] = [
    ['Curso', curso?.asignatura ?? ''],
    ['Carrera', curso?.carrera ?? ''],
    ['Grupo', curso?.grupo ?? ''],
    ['Docente', curso?.docente ?? ''],
  ]
  const metaPeriodo: [string, string][] = [
    ['Fecha desde', filtros?.fechaDesde ? fechaCorta(filtros.fechaDesde) : ''],
    ['Fecha hasta', filtros?.fechaHasta ? fechaCorta(filtros.fechaHasta) : ''],
    ['Fecha de exportación', new Date().toLocaleDateString('es-NI')],
  ]

  const hojaResumen = libro.addWorksheet('Resumen por sesión', {
    properties: { defaultRowHeight: 16 },
    views: [{ showGridLines: true }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  pintarHoja({
    hoja: hojaResumen,
    titulo: 'Asistencia por sesión',
    nombreTabla: 'ResumenSesion',
    encabezados: [
      'Fecha',
      'Estudiantes considerados',
      'Presentes',
      'Ausentes',
      'Tardanzas',
      'Justificados',
      'Sin registro',
      '% asistencia',
    ],
    filas: sesiones.map((fila) => [
      fechaCorta(fila.Fecha),
      fila.EstudiantesConsiderados,
      fila.TotalAsistencia,
      fila.Ausentes,
      fila.Tardanzas,
      fila.Justificados,
      fila.SinRegistro,
      fila.AsistenciaPorcentual,
    ]),
    metaCurso,
    metaPeriodo,
  })

  const hojaSexo = libro.addWorksheet('Por sexo', {
    properties: { defaultRowHeight: 16 },
    views: [{ showGridLines: true }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  pintarHoja({
    hoja: hojaSexo,
    titulo: 'Asistencia por sesión · Por sexo',
    nombreTabla: 'PorSexo',
    encabezados: ['Fecha', 'M cantidad', 'M %', 'F cantidad', 'F %'],
    filas: porSexo.map((fila) => [
      fechaCorta(fila.Fecha),
      fila.MCantidad,
      fila.MPorcentaje,
      fila.FCantidad,
      fila.FPorcentaje,
    ]),
    metaCurso,
    metaPeriodo,
  })

  const partesNombre = ['Asistencia_sesion', curso?.asignatura, curso?.grupo].filter(Boolean)
  const buffer = await libro.xlsx.writeBuffer()
  descargarBufferExcel(buffer as ArrayBuffer, nombreArchivoSeguro(partesNombre.join('_')))
}
