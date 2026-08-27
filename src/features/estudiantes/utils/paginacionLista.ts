import {
  esTamanoPagina,
  PAGINA_INICIAL,
  TAMANO_PAGINA_INICIAL,
} from '@/shared/api/paged'

export function parametrosListaDesdeUrl(searchParams: URLSearchParams) {
  const pageLeida = Number(searchParams.get('page'))
  const pageSizeLeido = Number(searchParams.get('pageSize'))
  const page = Number.isInteger(pageLeida) && pageLeida > 0 ? pageLeida : PAGINA_INICIAL
  const pageSize = esTamanoPagina(pageSizeLeido) ? pageSizeLeido : TAMANO_PAGINA_INICIAL
  const q = searchParams.get('q')?.trim() ?? ''

  return { page, pageSize, q }
}

export function searchParamsLista(params: { page: number; pageSize: number; q: string }) {
  const siguiente = new URLSearchParams()

  if (params.page !== PAGINA_INICIAL) {
    siguiente.set('page', String(params.page))
  }

  if (params.pageSize !== TAMANO_PAGINA_INICIAL) {
    siguiente.set('pageSize', String(params.pageSize))
  }

  const consulta = params.q.trim()
  if (consulta) {
    siguiente.set('q', consulta)
  }

  return siguiente
}
