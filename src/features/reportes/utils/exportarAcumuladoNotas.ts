import type { Worksheet } from 'exceljs'
import type {
  EncabezadoAcumuladoNotas,
  FiltroAcumuladoNotas,
  ReporteAcumuladoNotasFila,
} from '@/features/reportes/types'
import { descargarBufferExcel, nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { detalleFiltrosAcumulado } from '@/features/reportes/utils/presentacion'

const COLOR_ENCABEZADO = 'FF1F497D'
const COLOR_ACENTO = 'FF4F81BD'
const FILA_TABLA = 6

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

export async function exportarAcumuladoNotasExcel({
  encabezado,
  filas,
  filtros,
}: {
  encabezado?: EncabezadoAcumuladoNotas
  filas: ReporteAcumuladoNotasFila[]
  filtros: FiltroAcumuladoNotas
}) {
  const ExcelJS = (await import('exceljs')).default
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Gestión Académica'
  libro.created = new Date()

  const hoja = libro.addWorksheet('Acumulado de notas', {
    properties: { defaultRowHeight: 16 },
    views: [{ showGridLines: true }],
    pageSetup: { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })

  const subtitulo = [encabezado?.Carrera, encabezado?.Grupo, encabezado?.Docente]
    .filter(Boolean)
    .join(' · ')

  pintarTitulo(hoja, encabezado?.Curso || 'Acumulado de notas', 8)
  pintarMeta(hoja, 2, [
    ['Contexto', subtitulo],
    ['Estudiantes', encabezado?.CantEstudiantes ?? filas.length],
    ['Fecha de exportación', new Date().toLocaleDateString('es-NI')],
  ])

  hoja.mergeCells(3, 2, 3, 8)
  const etiquetaArea = hoja.getCell(3, 1)
  const valorArea = hoja.getCell(3, 2)
  etiquetaArea.value = 'Área'
  etiquetaArea.font = { name: 'Calibri', size: 11, bold: true, color: { argb: COLOR_ENCABEZADO } }
  valorArea.value = encabezado?.AreaConocimiento ?? ''
  valorArea.font = { name: 'Calibri', size: 11, color: { argb: COLOR_ENCABEZADO } }
  valorArea.alignment = { wrapText: true }
  if ((encabezado?.AreaConocimiento ?? '').length > 80) {
    hoja.getRow(3).height = 30
  }

  hoja.mergeCells(4, 1, 4, 8)
  const celdaFiltros = hoja.getCell(4, 1)
  celdaFiltros.value = detalleFiltrosAcumulado(filtros)
    .map(([etiqueta, valor]) => `${etiqueta}: ${valor}`)
    .join('   ·   ')
  celdaFiltros.font = { name: 'Calibri', size: 11, color: { argb: COLOR_ENCABEZADO } }
  celdaFiltros.alignment = { wrapText: true, vertical: 'middle' }
  hoja.getRow(4).height = 28

  const cuerpo = filas.map((fila) => [fila.CodigoSingu, fila.Nombre, fila.Notas])
  hoja.addTable({
    name: 'AcumuladoNotas',
    ref: `A${FILA_TABLA}`,
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleLight9',
      showRowStripes: true,
      showColumnStripes: false,
    },
    columns: [
      { name: 'Código SINGU', filterButton: true },
      { name: 'Nombre', filterButton: true },
      { name: 'Notas', filterButton: true },
    ],
    rows: cuerpo,
  })

  hoja.getRow(FILA_TABLA).alignment = { horizontal: 'center', vertical: 'middle' }
  hoja.getColumn(1).width = 16
  let anchoNombre = 'Nombre'.length
  for (const fila of cuerpo) {
    anchoNombre = Math.max(anchoNombre, String(fila[1]).length)
  }
  hoja.getColumn(2).width = Math.min(48, Math.max(28, anchoNombre + 2))
  hoja.getColumn(3).width = 12
  hoja.getColumn(3).numFmt = '0.00'
  hoja.getColumn(3).alignment = { horizontal: 'right' }

  const partesNombre = ['Acumulado_notas', encabezado?.Curso, encabezado?.Grupo].filter(Boolean)
  const buffer = await libro.xlsx.writeBuffer()
  descargarBufferExcel(buffer as ArrayBuffer, nombreArchivoSeguro(partesNombre.join('_')))
}
