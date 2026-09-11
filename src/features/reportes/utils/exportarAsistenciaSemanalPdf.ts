import type { jsPDF } from 'jspdf'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type { FiltroFechasReporte, ReporteAsistenciaSemanal } from '@/features/reportes/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { etiquetaPorcentaje } from '@/features/reportes/utils/presentacion'
import { fechaCorta } from '@/shared/utils/fechas'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const TEXTO_SECUNDARIO: [number, number, number] = [107, 114, 128]
const MARGEN = 12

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

export async function exportarAsistenciaSemanalPdf({
  filas,
  curso,
  filtros,
}: {
  filas: ReporteAsistenciaSemanal[]
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>
  filtros?: FiltroFechasReporte
}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const colIzq = MARGEN
  const colDer = anchoPagina / 2 + 4
  const anchoValor = anchoPagina / 2 - MARGEN - 34

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Asistencia semanal', anchoPagina / 2, 14, { align: 'center' })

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
    Math.max(
      escribirPar(
        doc,
        colIzq,
        y,
        'Fecha desde',
        filtros?.fechaDesde ? fechaCorta(filtros.fechaDesde) : 'Todo el período',
        anchoValor,
      ),
      escribirPar(
        doc,
        colDer,
        y,
        'Fecha hasta',
        filtros?.fechaHasta ? fechaCorta(filtros.fechaHasta) : 'Todo el período',
        anchoValor,
      ),
    ) + 2

  if (filas.length === 0) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(...AZUL_OSCURO)
    doc.text('No hay datos de asistencia para el período seleccionado.', MARGEN, y + 6)
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGEN, right: MARGEN, bottom: 14 },
      head: [
        [
          'Semana',
          'Sesiones según horario',
          'Sesiones realizadas',
          'Fechas',
          'Promedio física',
          '% asistencia',
        ],
      ],
      body: filas.map((fila) => [
        fila.Semana,
        fila.SesionesSegunHorario,
        fila.SesionesRealizadas,
        fila.FechasCorrespondientes,
        fila.PromedioAsistenciaFisica,
        etiquetaPorcentaje(fila.AsistenciaPorcentual),
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 1.6,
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
        0: { cellWidth: 22, halign: 'center' },
        1: { cellWidth: 36, halign: 'center' },
        2: { cellWidth: 34, halign: 'center' },
        4: { cellWidth: 30, halign: 'center' },
        5: { cellWidth: 28, halign: 'center', fontStyle: 'bold' },
      },
    })
  }

  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const pie = ['Gestión Académica', curso?.asignatura, curso?.grupo].filter(Boolean).join(' · ')
    doc.text(pie, MARGEN, altoPagina - 7)
    doc.text(`${pagina} / ${paginas}`, anchoPagina - MARGEN, altoPagina - 7, { align: 'right' })
  }

  const partesNombre = ['Asistencia_semanal', curso?.asignatura, curso?.grupo].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
