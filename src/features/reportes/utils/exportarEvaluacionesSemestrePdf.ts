import type { jsPDF } from 'jspdf'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { formatearPuntaje } from '@/features/evaluaciones/utils/notas'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import {
  contarObligatorias,
  textoCantidadEvaluaciones,
  textoCantidadObligatorias,
  textoNumeroSemana,
  textoObligatoria,
  textoPuntosParcial,
  textoTipoEvaluacion,
  totalesSemestre,
  type ParcialDelSemestre,
} from '@/features/reportes/utils/evaluacionesSemestre'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const TEXTO_SECUNDARIO: [number, number, number] = [107, 114, 128]
const FILA_OBLIGATORIA: [number, number, number] = [232, 244, 248]
const MARGEN = 14

type DocumentoConTabla = jsPDF & { lastAutoTable?: { finalY: number } }

function contextoCurso(curso?: CursoOfertadoResumen): string {
  return [curso?.carrera, curso?.grupo, curso?.docente].filter(Boolean).join(' · ')
}

export async function exportarEvaluacionesSemestrePdf({
  curso,
  parciales,
}: {
  curso?: CursoOfertadoResumen
  parciales: ParcialDelSemestre[]
}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as DocumentoConTabla
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const anchoUtil = anchoPagina - MARGEN * 2
  const totales = totalesSemestre(parciales)
  const subtitulo = contextoCurso(curso)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Evaluaciones del semestre', anchoPagina / 2, 16, { align: 'center' })

  doc.setDrawColor(...AZUL_PRINCIPAL)
  doc.setLineWidth(0.7)
  doc.line(MARGEN, 19, anchoPagina - MARGEN, 19)

  let y = 26
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(curso?.asignatura || 'Curso', anchoPagina / 2, y, { align: 'center' })
  y += 6

  if (subtitulo) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const lineasSub = doc.splitTextToSize(subtitulo, anchoUtil)
    doc.text(lineasSub, anchoPagina / 2, y, { align: 'center' })
    y += lineasSub.length * 5
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...AZUL_OSCURO)
  const resumen = [
    textoCantidadEvaluaciones(totales.evaluaciones),
    textoCantidadObligatorias(totales.obligatorias),
    textoPuntosParcial(totales.sumaPuntajes, totales.puntajeMaximo),
  ].join('  ·  ')
  y += 2
  doc.text(resumen, anchoPagina / 2, y, { align: 'center' })
  y += 8

  if (parciales.length === 0) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.text('Este curso no tiene parciales.', MARGEN, y)
  }

  for (const parcial of parciales) {
    if (y > altoPagina - 42) {
      doc.addPage()
      y = 16
    }

    const obligatorias = contarObligatorias(parcial.evaluaciones)
    doc.setFillColor(...AZUL_PRINCIPAL)
    doc.rect(MARGEN, y, anchoUtil, 14, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(parcial.nombre, MARGEN + 3, y + 6)
    doc.text(textoPuntosParcial(parcial.sumaPuntajes, parcial.puntajeMaximo), anchoPagina - MARGEN - 3, y + 6, {
      align: 'right',
    })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(
      `${textoCantidadEvaluaciones(parcial.evaluaciones.length)} · ${textoCantidadObligatorias(obligatorias)}`,
      MARGEN + 3,
      y + 11,
    )
    y += 16

    if (parcial.evaluaciones.length === 0) {
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(9)
      doc.setTextColor(...AZUL_OSCURO)
      doc.text('Este parcial aún no tiene evaluaciones.', MARGEN, y + 2)
      y += 10
      continue
    }

    autoTable(doc, {
      startY: y,
      margin: { left: MARGEN, right: MARGEN, bottom: 16 },
      head: [['Evaluación', 'Tipo', 'Semana', 'Puntos', 'Obligatoria']],
      body: parcial.evaluaciones.map((item) => [
        item.nombre,
        textoTipoEvaluacion(item),
        textoNumeroSemana(item.semana),
        formatearPuntaje(item.puntajeMaximo),
        textoObligatoria(item.esObligatoria),
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 1.8,
        textColor: AZUL_OSCURO,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: AZUL_OSCURO,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center',
      },
      alternateRowStyles: { fillColor: [245, 247, 248] },
      columnStyles: {
        0: { cellWidth: 76 },
        1: { cellWidth: 36 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 22, halign: 'right', fontStyle: 'bold' },
        4: { cellWidth: 24, halign: 'center' },
      },
      didParseCell: (data) => {
        const evaluacion = parcial.evaluaciones[data.row.index]
        if (data.section === 'body' && evaluacion?.esObligatoria) {
          data.cell.styles.fillColor = FILA_OBLIGATORIA
          if (data.column.index === 4) {
            data.cell.styles.fontStyle = 'bold'
          }
        }
      },
    })

    y = (doc.lastAutoTable?.finalY ?? y) + 8
  }

  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const pie = ['Evaluaciones del semestre', curso?.asignatura, curso?.grupo].filter(Boolean).join(' · ')
    doc.text(pie, MARGEN, altoPagina - 8)
    doc.text(`${pagina} / ${paginas}`, anchoPagina - MARGEN, altoPagina - 8, { align: 'right' })
  }

  const partesNombre = ['Evaluaciones_semestre', curso?.asignatura, curso?.grupo].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
