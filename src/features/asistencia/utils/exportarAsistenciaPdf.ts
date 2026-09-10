import type { jsPDF } from 'jspdf'
import type { AsistenciaFila, EstadoAsistencia, FiltroEstadoAsistencia } from '@/features/asistencia/types'
import {
  conteosPorEstado,
  etiquetaFiltroAsistencia,
  nombreEstadoAsistencia,
} from '@/features/asistencia/utils/prepararExportacionAsistencia'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { etiquetaTema, fechaCorta } from '@/shared/utils/fechas'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const TEXTO_SECUNDARIO: [number, number, number] = [107, 114, 128]
const MARGEN = 14
const COLORES_ESTADO: Record<string, { fondo: [number, number, number]; texto: [number, number, number] }> = {
  Presente: { fondo: [198, 239, 206], texto: [0, 97, 0] },
  Ausente: { fondo: [255, 199, 206], texto: [156, 0, 6] },
  Tardanza: { fondo: [255, 235, 156], texto: [156, 87, 0] },
  Justificado: { fondo: [189, 215, 238], texto: [31, 78, 121] },
  'Sin registro': { fondo: [242, 242, 242], texto: [89, 89, 89] },
}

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
  doc.text(lineas, x + 24, y)
  return Math.max(5, lineas.length * 4.4)
}

export async function exportarAsistenciaPdf({
  filas,
  estados,
  borrador,
  fecha,
  tema,
  curso,
  filtroEstado = 'todos',
}: {
  filas: AsistenciaFila[]
  estados: EstadoAsistencia[]
  borrador: Record<number, number | null>
  fecha: string
  tema: string | null
  curso?: Pick<CursoOfertadoResumen, 'asignatura' | 'carrera' | 'grupo' | 'docente'>
  filtroEstado?: FiltroEstadoAsistencia
}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const esTodos = filtroEstado === 'todos'
  const etiquetaListado = etiquetaFiltroAsistencia(filtroEstado, estados)
  const cuerpo = filas.map((fila) => [
    fila.carnet,
    fila.nombre,
    nombreEstadoAsistencia(borrador[fila.idInscripcion] ?? fila.idEstadoAsistencia, estados),
  ])
  const conteos = conteosPorEstado(cuerpo.map((fila) => String(fila[2])))

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const colIzq = MARGEN
  const colDer = anchoPagina / 2 + 2
  const anchoValor = anchoPagina / 2 - MARGEN - 28

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Lista de asistencia', anchoPagina / 2, 16, { align: 'center' })

  doc.setDrawColor(...AZUL_PRINCIPAL)
  doc.setLineWidth(0.7)
  doc.line(MARGEN, 19, anchoPagina - MARGEN, 19)

  let y = 26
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
      escribirPar(doc, colIzq, y, 'Fecha', fechaCorta(fecha), anchoValor),
      escribirPar(doc, colDer, y, 'Tema', etiquetaTema(tema), anchoValor),
    ) + 2

  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...AZUL_OSCURO)
  if (esTodos) {
    doc.setFontSize(9)
    const resumen = [
      `Presentes: ${conteos.get('Presente') ?? 0}`,
      `Ausentes: ${conteos.get('Ausente') ?? 0}`,
      `Tardanzas: ${conteos.get('Tardanza') ?? 0}`,
      `Justificados: ${conteos.get('Justificado') ?? 0}`,
      `Sin registro: ${conteos.get('Sin registro') ?? 0}`,
    ].join('    ')
    doc.text(resumen, MARGEN, y)
  } else {
    doc.setFontSize(12)
    doc.text(`${etiquetaListado}: ${cuerpo.length}`, MARGEN, y)
  }

  const indiceEstado = esTodos ? 3 : -1
  autoTable(doc, {
    startY: y + 4,
    head: [esTodos ? ['#', 'Carnet', 'Nombre Completo', 'Estado'] : ['#', 'Carnet', 'Nombre Completo']],
    body: cuerpo.map((fila, indice) =>
      esTodos ? [indice + 1, fila[0], fila[1], fila[2]] : [indice + 1, fila[0], fila[1]],
    ),
    margin: { left: MARGEN, right: MARGEN, bottom: 16 },
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 1.8,
      textColor: AZUL_OSCURO,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: AZUL_OSCURO,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: { fillColor: [245, 247, 248] },
    columnStyles: esTodos
      ? {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 32 },
          3: { cellWidth: 28, halign: 'center' },
        }
      : {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 36 },
        },
    didParseCell: (data) => {
      if (data.section !== 'body' || data.column.index !== indiceEstado) {
        return
      }
      const color = COLORES_ESTADO[String(data.cell.raw)]
      if (!color) {
        return
      }
      data.cell.styles.fillColor = color.fondo
      data.cell.styles.textColor = color.texto
      data.cell.styles.fontStyle = 'bold'
    },
  })

  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const pie = ['Gestión Académica', curso?.asignatura, curso?.grupo].filter(Boolean).join(' · ')
    doc.text(pie, MARGEN, altoPagina - 8)
    doc.text(`${pagina} / ${paginas}`, anchoPagina - MARGEN, altoPagina - 8, { align: 'right' })
  }

  const sufijo = esTodos ? [] : [etiquetaListado]
  const partesNombre = ['Asistencia', ...sufijo, curso?.asignatura, curso?.grupo, fecha.slice(0, 10)].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
