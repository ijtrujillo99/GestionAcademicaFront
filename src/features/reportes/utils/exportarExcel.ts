export type ColumnaExcel = {
  clave: string
  encabezado: string
  tipo?: 'texto' | 'numero' | 'auto'
}

export type MetaExcel = {
  titulo: string
  filas: [string, string][]
}

type FilaOrigen = Record<string, string | number | null | undefined>

function valorCelda(
  valor: string | number | null | undefined,
  tipo: ColumnaExcel['tipo'] = 'auto',
): string | number {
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

export function descargarBufferExcel(buffer: ArrayBuffer, nombreArchivo: string) {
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

export function nombreArchivoSeguro(nombre: string): string {
  const limpio = nombre
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._]+|[._]+$/g, '')
  return (limpio || 'reporte').slice(0, 80)
}

function anchoColumna(encabezado: string, filas: (string | number)[][], indice: number): number {
  let maximo = encabezado.length
  for (const fila of filas) {
    const valor = fila[indice]
    const largo = valor === undefined || valor === '' ? 0 : String(valor).length
    if (largo > maximo) {
      maximo = largo
    }
  }
  return Math.min(45, Math.max(12, maximo + 2))
}

export async function descargarExcel({
  filas,
  columnas,
  nombreArchivo,
  nombreHoja,
  meta,
}: {
  filas: FilaOrigen[]
  columnas: ColumnaExcel[]
  nombreArchivo: string
  nombreHoja: string
  meta?: MetaExcel
}) {
  const { utils, writeFile } = await import('xlsx')

  const cuerpo = filas.map((fila) =>
    columnas.map((columna) => valorCelda(fila[columna.clave], columna.tipo ?? 'auto')),
  )

  const hojaDatos: (string | number)[][] = []
  if (meta) {
    hojaDatos.push([meta.titulo])
    for (const [etiqueta, valor] of meta.filas) {
      if (valor) {
        hojaDatos.push([etiqueta, valor])
      }
    }
    hojaDatos.push([])
  }
  hojaDatos.push(columnas.map((columna) => columna.encabezado))
  hojaDatos.push(...cuerpo)

  const hoja = utils.aoa_to_sheet(hojaDatos)
  hoja['!cols'] = columnas.map((columna, indice) => ({
    wch: anchoColumna(columna.encabezado, cuerpo, indice),
  }))

  const libro = utils.book_new()
  utils.book_append_sheet(libro, hoja, nombreHoja.slice(0, 31) || 'Hoja1')
  writeFile(libro, `${nombreArchivoSeguro(nombreArchivo)}.xlsx`)
}
