export type ErrorApiCuerpo = {
  type?: string
  title?: string
  status?: number
  detail?: string
  errors?: Record<string, string[]>
}

export class ErrorApi extends Error {
  readonly status: number
  readonly title: string
  readonly detail: string
  readonly errors?: Record<string, string[]>

  constructor(cuerpo: ErrorApiCuerpo, status: number) {
    const detail = cuerpo.detail?.trim() || 'Ocurrió un error al hablar con la API.'
    super(detail)
    this.name = 'ErrorApi'
    this.status = cuerpo.status ?? status
    this.title = cuerpo.title ?? 'Error'
    this.detail = detail
    this.errors = cuerpo.errors
  }
}

export function mensajeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    return error.detail
  }

  if (error instanceof TypeError) {
    return 'No se pudo conectar con la API. ¿Está en ejecución?'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Ocurrió un error inesperado.'
}

export async function errorDesdeRespuesta(respuesta: Response): Promise<ErrorApi> {
  const texto = await respuesta.text()

  try {
    const cuerpo = JSON.parse(texto) as ErrorApiCuerpo
    return new ErrorApi(cuerpo, respuesta.status)
  } catch {
    return new ErrorApi(
      {
        title: 'Error',
        status: respuesta.status,
        detail: texto || `La API respondió ${respuesta.status}.`,
      },
      respuesta.status,
    )
  }
}
