import type { Worksheet } from 'exceljs'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { descargarBufferExcel, nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import {
  contarObligatorias,
  textoCantidadEvaluaciones,
  textoCantidadObligatorias,
  textoObligatoria,
  textoPuntosParcial,
  textoTipoEvaluacion,
  totalesSemestre,
  type ParcialDelSemestre,
} from '@/features/reportes/utils/evaluacionesSemestre'

const COLOR_TITULO = 'FF023047'
const COLOR_ACENTO = 'FF0077B6'
const COLOR_FILA = 'FFE8F4F8'
const COLUMNAS = 5

function pintarTitulo(hoja: Worksheet, titulo: string) {
  hoja.mergeCells(1, 1, 1, COLUMNAS)
  const celda = hoja.getCell(1, 1)
  celda.value = titulo
  celda.font = { name: 'Calibri', size: 16, bold: true, color: { argb: COLOR_TITULO } }
  celda.alignment = { horizontal: 'center', vertical: 'middle' }
  for (let col = 1; col <= COLUMNAS; col += 1) {
    hoja.getCell(1, col).border = {
      bottom: { style: 'medium', color: { argb: COLOR_ACENTO } },
    }
  }
  hoja.getRow(1).height = 24
}

function escribirLinea(hoja: Worksheet, fila: number, texto: string, negrita = false) {
  hoja.mergeCells(fila, 1, fila, COLUMNAS)
  const celda = hoja.getCell(fila, 1)
  celda.value = texto
  celda.font = { name: 'Calibri', size: 11, bold: negrita, color: { argb: COLOR_TITULO } }
  celda.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
  hoja.getRow(fila).height = 18
}

function pintarEncabezadoTabla(hoja: Worksheet, fila: number) {
  const encabezados = ['Evaluación', 'Tipo', 'Semana', 'Puntos', 'Obligatoria']
  encabezados.forEach((encabezado, indice) => {
    const celda = hoja.getCell(fila, indice + 1)
    celda.value = encabezado
    celda.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
    celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_TITULO } }
    celda.alignment = { horizontal: 'center', vertical: 'middle' }
  })
  hoja.getRow(fila).height = 20
}

export async function exportarEvaluacionesSemestreExcel({
  curso,
  parciales,
}: {
  curso?: CursoOfertadoResumen
  parciales: ParcialDelSemestre[]
}) {
  const ExcelJS = (await import('exceljs')).default
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Gestión Académica'
  libro.created = new Date()

  const hoja = libro.addWorksheet('Evaluaciones', {
    properties: { defaultRowHeight: 18 },
    views: [{ showGridLines: false }],
    pageSetup: {
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      paperSize: 9,
    },
  })

  const totales = totalesSemestre(parciales)
  const subtitulo = [curso?.carrera, curso?.grupo, curso?.docente].filter(Boolean).join(' · ')

  pintarTitulo(hoja, 'Evaluaciones del semestre')
  escribirLinea(hoja, 2, curso?.asignatura || 'Curso', true)
  escribirLinea(hoja, 3, subtitulo)
  escribirLinea(
    hoja,
    4,
    [
      textoCantidadEvaluaciones(totales.evaluaciones),
      textoCantidadObligatorias(totales.obligatorias),
      textoPuntosParcial(totales.sumaPuntajes, totales.puntajeMaximo),
    ].join('   ·   '),
  )
  escribirLinea(hoja, 5, `Exportado el ${new Date().toLocaleDateString('es-NI')}`)

  let fila = 7
  if (parciales.length === 0) {
    escribirLinea(hoja, fila, 'Este curso no tiene parciales.')
  }

  for (const parcial of parciales) {
    hoja.mergeCells(fila, 1, fila, COLUMNAS)
    const barra = hoja.getCell(fila, 1)
    const obligatorias = contarObligatorias(parcial.evaluaciones)
    barra.value = `${parcial.nombre}    ·    ${textoPuntosParcial(parcial.sumaPuntajes, parcial.puntajeMaximo)}    ·    ${textoCantidadEvaluaciones(parcial.evaluaciones.length)}    ·    ${textoCantidadObligatorias(obligatorias)}`
    barra.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FFFFFFFF' } }
    barra.alignment = { vertical: 'middle', wrapText: true }
    for (let col = 1; col <= COLUMNAS; col += 1) {
      hoja.getCell(fila, col).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: COLOR_ACENTO },
      }
    }
    hoja.getRow(fila).height = 24
    fila += 1

    if (parcial.evaluaciones.length === 0) {
      escribirLinea(hoja, fila, 'Este parcial aún no tiene evaluaciones.')
      fila += 2
      continue
    }

    pintarEncabezadoTabla(hoja, fila)
    fila += 1

    for (const evaluacion of parcial.evaluaciones) {
      const valores: Array<string | number> = [
        evaluacion.nombre,
        textoTipoEvaluacion(evaluacion),
        evaluacion.semana ?? '—',
        evaluacion.puntajeMaximo,
        textoObligatoria(evaluacion.esObligatoria),
      ]
      valores.forEach((valor, indice) => {
        const celda = hoja.getCell(fila, indice + 1)
        celda.value = valor
        celda.font = {
          name: 'Calibri',
          size: 11,
          bold: indice === 3 || (indice === 4 && evaluacion.esObligatoria),
          color: { argb: COLOR_TITULO },
        }
        celda.alignment = {
          vertical: 'middle',
          horizontal: indice === 0 || indice === 1 ? 'left' : 'center',
          wrapText: indice === 0,
        }
        if (evaluacion.esObligatoria) {
          celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_FILA } }
        }
      })
      hoja.getCell(fila, 4).alignment = { vertical: 'middle', horizontal: 'right' }
      hoja.getCell(fila, 4).numFmt = Number.isInteger(evaluacion.puntajeMaximo) ? '0' : '0.##'
      const largo = evaluacion.nombre.length
      hoja.getRow(fila).height = largo > 42 ? 32 : 18
      fila += 1
    }

    fila += 1
  }

  hoja.getColumn(1).width = 46
  hoja.getColumn(2).width = 22
  hoja.getColumn(3).width = 14
  hoja.getColumn(4).width = 12
  hoja.getColumn(5).width = 16

  const partesNombre = ['Evaluaciones_semestre', curso?.asignatura, curso?.grupo].filter(Boolean)
  const buffer = await libro.xlsx.writeBuffer()
  descargarBufferExcel(buffer as ArrayBuffer, nombreArchivoSeguro(partesNombre.join('_')))
}
