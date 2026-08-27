export type PagedResult<T> = {
  items: T[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export const PAGINA_INICIAL = 1
export const TAMANO_PAGINA_INICIAL = 10
export const TAMANOS_PAGINA = [10, 25, 50, 100] as const
export type TamanoPagina = (typeof TAMANOS_PAGINA)[number]

export function esTamanoPagina(valor: number): valor is TamanoPagina {
  return (TAMANOS_PAGINA as readonly number[]).includes(valor)
}

export function rutaConConsulta(
  ruta: string,
  params: Record<string, string | number | boolean | null | undefined>,
): string {
  const search = new URLSearchParams()

  for (const [clave, valor] of Object.entries(params)) {
    if (valor === undefined || valor === null) {
      continue
    }

    if (typeof valor === 'string' && valor.trim() === '') {
      continue
    }

    search.set(clave, String(valor))
  }

  const consulta = search.toString()
  return consulta ? `${ruta}?${consulta}` : ruta
}
