import type { jsPDF } from 'jspdf'
import type {
  EncabezadoAcumuladoNotas,
  FiltroAcumuladoNotas,
  ReporteAcumuladoNotasFila,
} from '@/features/reportes/types'
import { nombreArchivoSeguro } from '@/features/reportes/utils/exportarExcel'
import { etiquetaInclusionAcumulado, etiquetaNota } from '@/features/reportes/utils/presentacion'

const AZUL_OSCURO: [number, number, number] = [2, 48, 71]
const AZUL_PRINCIPAL: [number, number, number] = [0, 119, 182]
const TEXTO_SECUNDARIO: [number, number, number] = [107, 114, 128]
const MARGEN = 14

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

export async function exportarAcumuladoNotasPdf({
  encabezado,
  filas,
  filtros,
}: {
  encabezado?: EncabezadoAcumuladoNotas
  filas: ReporteAcumuladoNotasFila[]
  filtros: FiltroAcumuladoNotas
}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const anchoPagina = doc.internal.pageSize.getWidth()
  const altoPagina = doc.internal.pageSize.getHeight()
  const colIzq = MARGEN
  const colDer = anchoPagina / 2 + 2
  const anchoValor = anchoPagina / 2 - MARGEN - 32

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...AZUL_OSCURO)
  doc.text('Acumulado de notas', anchoPagina / 2, 16, { align: 'center' })

  doc.setDrawColor(...AZUL_PRINCIPAL)
  doc.setLineWidth(0.7)
  doc.line(MARGEN, 19, anchoPagina - MARGEN, 19)

  let y = 26
  y += Math.max(
    escribirPar(doc, colIzq, y, 'Curso', encabezado?.Curso ?? '', anchoValor),
    escribirPar(doc, colDer, y, 'Carrera', encabezado?.Carrera ?? '', anchoValor),
  )
  y += Math.max(
    escribirPar(doc, colIzq, y, 'Grupo', encabezado?.Grupo ?? '', anchoValor),
    escribirPar(doc, colDer, y, 'Docente', encabezado?.Docente ?? '', anchoValor),
  )
  y += Math.max(
    escribirPar(doc, colIzq, y, 'Estudiantes', String(encabezado?.CantEstudiantes ?? filas.length), anchoValor),
    escribirPar(doc, colDer, y, 'Incluye', etiquetaInclusionAcumulado(filtros), anchoValor),
  )
  if (encabezado?.AreaConocimiento) {
    y += escribirPar(doc, colIzq, y, 'Área', encabezado.AreaConocimiento, anchoPagina - MARGEN * 2 - 32)
  }
  y += 2

  if (filas.length === 0) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(...AZUL_OSCURO)
    doc.text('No hay estudiantes activos para este filtro.', MARGEN, y + 6)
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGEN, right: MARGEN, bottom: 16 },
      head: [['#', 'Código', 'Nombre', 'Notas']],
      body: filas.map((fila, indice) => [
        indice + 1,
        fila.CodigoSingu,
        fila.Nombre,
        etiquetaNota(fila.Notas),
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
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 28, halign: 'center' },
        3: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
      },
    })
  }

  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...TEXTO_SECUNDARIO)
    const pie = ['Gestión Académica', encabezado?.Curso, encabezado?.Grupo].filter(Boolean).join(' · ')
    doc.text(pie, MARGEN, altoPagina - 8)
    doc.text(`${pagina} / ${paginas}`, anchoPagina - MARGEN, altoPagina - 8, { align: 'right' })
  }

  const partesNombre = ['Acumulado_notas', encabezado?.Curso, encabezado?.Grupo].filter(Boolean)
  doc.save(`${nombreArchivoSeguro(partesNombre.join('_'))}.pdf`)
}
