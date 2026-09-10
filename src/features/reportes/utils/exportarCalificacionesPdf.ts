import type { jsPDF } from 'jspdf'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import {
  clavesEvaluacion,
  clavesEvaluacionEvaluadas,
  esRetiradaSinNotasReales,
  etiquetaCeldaEvaluacion,
} from '@/features/reportes/utils/presentacion'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const TEXTO_SECUNDARIO: [number, number, number] = [107, 114, 128]
const MARGEN = 10

function escribirPar(
  doc: jsPDF,
  x: number,
  y: number,
  etiqueta: string,
  valor: string,
  anchoValor: number,
): number {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text(etiqueta, x, y)
  doc.setFont('helvetica', 'normal')
  const lineas = doc.splitTextToSize(valor || '—', anchoValor)
  doc.text(lineas, x + 28, y)
  return Math.max(5, lineas.length * 4.4)
}

function esCero(valor: string | number): boolean {
  return valor === 0 || valor === '0'
}

export async function exportarCalificacionesPdf(
  filas: ReporteCalificacionesFila[],
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>,
) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const dinamicas = clavesEvaluacion(filas)
  const evaluadas = clavesEvaluacionEvaluadas(filas)
  const visibles = filas.filter((fila) => !esRetiradaSinNotasReales(fila, dinamicas))
  const indiceAcumulado = 3 + evaluadas.length

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const colIzq = MARGEN
  const colDer = anchoPagina / 2 + 4
  const anchoValor = anchoPagina / 2 - MARGEN - 34

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Reporte de calificaciones', anchoPagina / 2, 14, { align: 'center' })

  doc.setDrawColor(...AZUL_PRINCIPAL)
  doc.setLineWidth(0.7)
  doc.line(MARGEN, 17, anchoPagina - MARGEN, 17)

  let y = 24
  y += Math.max(
    escribirPar(doc, colIzq, y, 'Curso', curso?.asignatura ?? '', anchoValor),
    escribirPar(doc, colDer, y, 'Carrera', curso?.carrera ?? '', anchoValor),
  )
  y += Math.max(
    escribirPar(doc, colIzq, y, 'Grupo', curso?.grupo ?? '', anchoValor),
    escribirPar(doc, colDer, y, 'Docente', curso?.docente ?? '', anchoValor),
  )
  y +=
    escribirPar(
      doc,
      colIzq,
      y,
      'Exportado',
      new Date().toLocaleDateString('es-NI'),
      anchoValor,
    ) + 2

  if (visibles.length === 0) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(...AZUL_OSCURO)
    doc.text('No hay calificaciones para este curso.', MARGEN, y + 6)
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGEN, right: MARGEN, bottom: 14 },
      head: [['#', 'Carnet', 'Nombre Completo', ...evaluadas, 'Acumulado']],
      body: visibles.map((fila, indice) => [
        indice + 1,
        fila.Carnet,
        String(fila['Nombre Completo']),
        ...evaluadas.map((clave) => etiquetaCeldaEvaluacion(fila[clave])),
        fila.AcumuladoTotal,
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 7,
        cellPadding: 1.3,
        textColor: AZUL_OSCURO,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: AZUL_OSCURO,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7,
        halign: 'center',
        valign: 'middle',
      },
      alternateRowStyles: { fillColor: [245, 247, 248] },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 26, halign: 'center' },
        2: { cellWidth: 58, halign: 'left' },
        [indiceAcumulado]: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.section !== 'body') {
          return
        }
        const esEvaluacion = data.column.index > 2 && data.column.index < indiceAcumulado
        if (esEvaluacion) {
          data.cell.styles.halign = 'center'
          if (esCero(String(data.cell.raw ?? ''))) {
            data.cell.styles.fillColor = [180, 35, 24]
            data.cell.styles.textColor = [255, 255, 255]
            data.cell.styles.fontStyle = 'bold'
          }
        }
        if (data.column.index === indiceAcumulado) {
          data.cell.styles.halign = 'center'
        }
      },
    })
  }

  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const pie = ['Gestión Académica', curso?.asignatura, curso?.grupo, 'Solo evaluaciones ya calificadas']
      .filter(Boolean)
      .join(' · ')
    doc.text(pie, MARGEN, altoPagina - 7)
    doc.text(`${pagina} / ${paginas}`, anchoPagina - MARGEN, altoPagina - 7, { align: 'right' })
  }

  const partesNombre = ['Calificaciones', curso?.asignatura, curso?.grupo].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
