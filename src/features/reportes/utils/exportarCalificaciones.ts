import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { clavesEvaluacion } from '@/features/reportes/utils/presentacion'

const COLOR_ENCABEZADO = 'FF1F497D'
const COLOR_ACENTO = 'FF4F81BD'
const COLOR_CERO = 'FFFF0000'
const COLOR_TEXTO_CERO = 'FFFFFFFF'
const FILA_TABLA = 4

type Celda = string | number

function valorCelda(valor: string | number | null | undefined, tipo: 'texto' | 'numero' | 'auto'): Celda {
  if (valor === null || valor === undefined) {
    return ''
  }

  if (tipo === 'texto') {
    return String(valor)
  }

  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return valor
  }

  const texto = String(valor).trim()
  if (texto.toLowerCase() === 'sin evaluar') {
    return 'Sin evaluar'
  }

  if (tipo === 'numero' || (tipo === 'auto' && /^-?\d+(?:[.,]\d+)?$/.test(texto))) {
    const numero = Number(texto.replace(',', '.'))
    if (Number.isFinite(numero)) {
      return numero
    }
  }

  return String(valor)
}

function letraColumna(indice: number): string {
  let restante = indice
  let letra = ''
  while (restante > 0) {
    const modulo = (restante - 1) % 26
    letra = String.fromCharCode(65 + modulo) + letra
    restante = Math.floor((restante - 1) / 26)
  }
  return letra
}

function anchoNombre(filas: Celda[][]): number {
  let maximo = 'Nombre Completo'.length
  for (const fila of filas) {
    maximo = Math.max(maximo, String(fila[1] ?? '').length)
  }
  return Math.min(42, Math.max(28, maximo + 2))
}

function anchoEvaluacion(encabezado: string): number {
  return Math.min(24, Math.max(14, Math.ceil(encabezado.length / 3)))
}

function descargarBuffer(buffer: ArrayBuffer, nombreArchivo: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `${nombreArchivo}.xlsx`
  enlace.click()
  URL.revokeObjectURL(url)
}

export async function exportarCalificacionesExcel(
  filas: ReporteCalificacionesFila[],
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>,
) {
  const ExcelJS = (await import('exceljs')).default
  const evaluaciones = clavesEvaluacion(filas)
  const encabezados = ['Carnet', 'Nombre Completo', ...evaluaciones, 'Acumulado']
  const totalColumnas = encabezados.length
  const ultimaColumna = letraColumna(totalColumnas)
  const columnasTitulo = Math.max(totalColumnas, 10)

  const cuerpo = filas.map((fila) => [
    valorCelda(fila.Carnet, 'texto'),
    valorCelda(fila['Nombre Completo'], 'texto'),
    ...evaluaciones.map((clave) => valorCelda(fila[clave], 'auto')),
    valorCelda(fila.AcumuladoTotal, 'numero'),
  ])

  const libro = new ExcelJS.Workbook()
  libro.creator = 'Gestión Académica'
  libro.created = new Date()

  const hoja = libro.addWorksheet('Calificaciones', {
    properties: { defaultRowHeight: 16 },
    views: [{ showGridLines: true }],
    pageSetup: {
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  })

  hoja.mergeCells(1, 1, 1, columnasTitulo)
  const titulo = hoja.getCell(1, 1)
  titulo.value = 'Reporte de calificaciones'
  titulo.font = { name: 'Calibri', size: 15, bold: true, color: { argb: COLOR_ENCABEZADO } }
  titulo.alignment = { horizontal: 'center', vertical: 'middle' }
  for (let col = 1; col <= columnasTitulo; col += 1) {
    hoja.getCell(1, col).border = {
      bottom: { style: 'thick', color: { argb: COLOR_ACENTO } },
    }
  }
  hoja.getRow(1).height = 20

  const meta: [string, string][] = [
    ['Curso', curso?.asignatura ?? ''],
    ['Carrera', curso?.carrera ?? ''],
    ['Grupo', curso?.grupo ?? ''],
    ['Docente', curso?.docente ?? ''],
    ['Fecha de exportación', new Date().toLocaleDateString('es-NI')],
  ]
  meta.forEach(([etiqueta, valor], indice) => {
    const colEtiqueta = indice * 2 + 1
    const colValor = colEtiqueta + 1
    const celdaEtiqueta = hoja.getCell(2, colEtiqueta)
    const celdaValor = hoja.getCell(2, colValor)
    celdaEtiqueta.value = etiqueta
    celdaValor.value = valor
    celdaEtiqueta.font = { name: 'Calibri', size: 11, bold: true, color: { argb: COLOR_ENCABEZADO } }
    celdaValor.font = { name: 'Calibri', size: 11, color: { argb: COLOR_ENCABEZADO } }
  })
  hoja.getRow(2).height = 17

  const ultimaFila = FILA_TABLA + cuerpo.length
  hoja.addTable({
    name: 'Calificaciones',
    ref: `A${FILA_TABLA}`,
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleLight9',
      showRowStripes: true,
      showColumnStripes: true,
    },
    columns: encabezados.map((nombre) => ({ name: nombre, filterButton: true })),
    rows: cuerpo,
  })
  hoja.getRow(FILA_TABLA).height = evaluaciones.length > 0 ? 79 : 18

  const filaEncabezado = hoja.getRow(FILA_TABLA)
  filaEncabezado.eachCell((celda, colNumber) => {
    const esEvaluacion = colNumber > 2 && colNumber < totalColumnas
    celda.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: esEvaluacion,
    }
  })

  hoja.getColumn(1).width = 11
  hoja.getColumn(2).width = anchoNombre(cuerpo)
  evaluaciones.forEach((encabezado, indice) => {
    hoja.getColumn(3 + indice).width = anchoEvaluacion(encabezado)
  })
  hoja.getColumn(totalColumnas).width = 13

  if (cuerpo.length > 0 && totalColumnas > 2) {
    hoja.addConditionalFormatting({
      ref: `C${FILA_TABLA + 1}:${ultimaColumna}${ultimaFila}`,
      rules: [
        {
          type: 'cellIs',
          operator: 'equal',
          formulae: ['0'],
          priority: 1,
          style: {
            fill: {
              type: 'pattern',
              pattern: 'solid',
              bgColor: { argb: COLOR_CERO },
            },
            font: { color: { argb: COLOR_TEXTO_CERO } },
          },
        },
      ],
    })
  }

  const partesNombre = ['Calificaciones', curso?.asignatura, curso?.grupo].filter(Boolean)
  const buffer = await libro.xlsx.writeBuffer()
  descargarBuffer(buffer as ArrayBuffer, nombreArchivoSeguro(partesNombre.join('_')))
}
