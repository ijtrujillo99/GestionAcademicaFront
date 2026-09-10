import type { jsPDF } from 'jspdf'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import type {
  FiltroFechasReporte,
  ReporteAsistenciaSesionFila,
  ReporteAsistenciaSexoFila,
} from '@/features/reportes/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { etiquetaPorcentaje } from '@/features/reportes/utils/presentacion'
import { fechaCorta } from '@/shared/utils/fechas'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const AZUL_SEXO: [number, number, number] = [0, 119, 182]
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

function celdaSexo(valor: number | undefined, esPorcentaje = false): string | number {
  if (valor == null) {
    return '—'
  }
  return esPorcentaje ? etiquetaPorcentaje(valor) : valor
}

export async function exportarAsistenciaSesionPdf({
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
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const colIzq = MARGEN
  const colDer = anchoPagina / 2 + 4
  const anchoValor = anchoPagina / 2 - MARGEN - 34
  const sexoPorClase = new Map(porSexo.map((fila) => [fila.IdClase, fila]))

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Asistencia por sesión', anchoPagina / 2, 14, { align: 'center' })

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

  if (sesiones.length === 0) {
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
          { content: 'Resumen por sesión', colSpan: 8, styles: { fillColor: AZUL_OSCURO } },
          { content: 'Por sexo', colSpan: 4, styles: { fillColor: AZUL_SEXO } },
        ],
        [
          'Fecha',
          'Considerados',
          'Presentes',
          'Ausentes',
          'Tardanzas',
          'Justificados',
          'Sin registro',
          '% asistencia',
          'M cantidad',
          'M %',
          'F cantidad',
          'F %',
        ],
      ],
      body: sesiones.map((fila) => {
        const sexo = sexoPorClase.get(fila.IdClase)
        return [
          fechaCorta(fila.Fecha),
          fila.EstudiantesConsiderados,
          fila.TotalAsistencia,
          fila.Ausentes,
          fila.Tardanzas,
          fila.Justificados,
          fila.SinRegistro,
          etiquetaPorcentaje(fila.AsistenciaPorcentual),
          celdaSexo(sexo?.MCantidad),
          celdaSexo(sexo?.MPorcentaje, true),
          celdaSexo(sexo?.FCantidad),
          celdaSexo(sexo?.FPorcentaje, true),
        ]
      }),
      styles: {
        font: 'helvetica',
        fontSize: 7,
        cellPadding: 1.3,
        textColor: AZUL_OSCURO,
        overflow: 'linebreak',
        halign: 'center',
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
        0: { cellWidth: 32, halign: 'left' },
        8: { cellWidth: 18 },
        9: { cellWidth: 16 },
        10: { cellWidth: 18 },
        11: { cellWidth: 16 },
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

  const partesNombre = ['Asistencia_sesion', curso?.asignatura, curso?.grupo].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
