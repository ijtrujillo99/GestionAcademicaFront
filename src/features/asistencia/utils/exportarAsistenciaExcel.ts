import type { Worksheet } from 'exceljs'
import type { AsistenciaFila, EstadoAsistencia } from '@/features/asistencia/types'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { descargarBufferExcel, nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { etiquetaTema, fechaCorta } from '@/shared/utils/fechas'

const COLOR_ENCABEZADO = 'FF1F497D'
const COLOR_ACENTO = 'FF4F81BD'
const FILA_TABLA = 5
const COLORES_ESTADO: Record<string, { fondo: string; texto: string }> = {
  Presente: { fondo: 'FFC6EFCE', texto: 'FF006100' },
  Ausente: { fondo: 'FFFFC7CE', texto: 'FF9C0006' },
  Tardanza: { fondo: 'FFFFEB9C', texto: 'FF9C5700' },
  Justificado: { fondo: 'FFBDD7EE', texto: 'FF1F4E79' },
  'Sin registro': { fondo: 'FFF2F2F2', texto: 'FF595959' },
}

function nombreEstado(idEstado: number | null | undefined, estados: EstadoAsistencia[]): string {
  if (idEstado == null) {
    return 'Sin registro'
  }
  return estados.find((estado) => estado.idEstadoAsistencia === idEstado)?.nombre ?? 'Sin registro'
}

function pintarTitulo(hoja: Worksheet, columnas: number) {
  hoja.mergeCells(1, 1, 1, columnas)
  const titulo = hoja.getCell(1, 1)
  titulo.value = 'Lista de asistencia'
  titulo.font = { name: 'Calibri', size: 15, bold: true, color: { argb: COLOR_ENCABEZADO } }
  titulo.alignment = { horizontal: 'center', vertical: 'middle' }
  for (let col = 1; col <= columnas; col += 1) {
    hoja.getCell(1, col).border = {
      bottom: { style: 'thick', color: { argb: COLOR_ACENTO } },
    }
  }
  hoja.getRow(1).height = 20
}

function pintarMeta(hoja: Worksheet, fila: number, pares: [string, string | number][]) {
  pares.forEach(([etiqueta, valor], indice) => {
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

export async function exportarAsistenciaExcel({
  filas,
  estados,
  borrador,
  fecha,
  tema,
  curso,
}: {
  filas: AsistenciaFila[]
  estados: EstadoAsistencia[]
  borrador: Record<number, number | null>
  fecha: string
  tema: string | null
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>
}) {
  const ExcelJS = (await import('exceljs')).default
  const encabezados = ['Carnet', 'Nombre Completo', 'Estado']
  const cuerpo = filas.map((fila) => [
    fila.carnet,
    fila.nombre,
    nombreEstado(borrador[fila.idInscripcion] ?? fila.idEstadoAsistencia, estados),
  ])

  const conteos = new Map<string, number>()
  for (const [, , estado] of cuerpo) {
    conteos.set(estado, (conteos.get(estado) ?? 0) + 1)
  }

  const libro = new ExcelJS.Workbook()
  libro.creator = 'Gestión Académica'
  libro.created = new Date()

  const hoja = libro.addWorksheet('Asistencia', {
    properties: { defaultRowHeight: 16 },
    views: [{ showGridLines: true }],
    pageSetup: {
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  })

  pintarTitulo(hoja, 10)
  pintarMeta(hoja, 2, [
    ['Curso', curso?.asignatura ?? ''],
    ['Carrera', curso?.carrera ?? ''],
    ['Grupo', curso?.grupo ?? ''],
    ['Docente', curso?.docente ?? ''],
    ['Fecha de sesión', fechaCorta(fecha)],
  ])
  pintarMeta(hoja, 3, [
    ['Tema', etiquetaTema(tema)],
    ['Presentes', conteos.get('Presente') ?? 0],
    ['Ausentes', conteos.get('Ausente') ?? 0],
    ['Tardanzas', conteos.get('Tardanza') ?? 0],
    ['Sin registro', conteos.get('Sin registro') ?? 0],
  ])

  hoja.addTable({
    name: 'Asistencia',
    ref: `A${FILA_TABLA}`,
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleLight9',
      showRowStripes: true,
      showColumnStripes: false,
    },
    columns: encabezados.map((nombre) => ({ name: nombre, filterButton: true })),
    rows: cuerpo,
  })

  const filaEncabezado = hoja.getRow(FILA_TABLA)
  filaEncabezado.height = 18
  filaEncabezado.eachCell((celda) => {
    celda.alignment = { horizontal: 'center', vertical: 'middle' }
  })

  cuerpo.forEach((fila, indice) => {
    const estado = String(fila[2])
    const color = COLORES_ESTADO[estado] ?? COLORES_ESTADO['Sin registro']
    const celda = hoja.getCell(FILA_TABLA + 1 + indice, 3)
    celda.alignment = { horizontal: 'center', vertical: 'middle' }
    celda.font = { name: 'Calibri', size: 11, bold: true, color: { argb: color.texto } }
    celda.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: color.fondo },
    }
  })

  hoja.getColumn(1).width = 14
  let anchoNombre = 'Nombre Completo'.length
  for (const fila of cuerpo) {
    anchoNombre = Math.max(anchoNombre, String(fila[1]).length)
  }
  hoja.getColumn(2).width = Math.min(42, Math.max(28, anchoNombre + 2))
  hoja.getColumn(3).width = 16

  const partesNombre = ['Asistencia', curso?.asignatura, curso?.grupo, fecha.slice(0, 10)].filter(Boolean)
  const buffer = await libro.xlsx.writeBuffer()
  descargarBufferExcel(buffer as ArrayBuffer, nombreArchivoSeguro(partesNombre.join('_')))
}
