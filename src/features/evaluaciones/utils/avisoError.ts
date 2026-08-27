import { ErrorApi, mensajeError } from '@/shared/api/errors'

export type AvisoGuardado = {
  titulo: string
  mensajes: string[]
  pie?: string
  severidad: 'warning' | 'error'
}

export function avisoValidacionLocal(mensajes: string[], pie?: string): AvisoGuardado {
  return {
    titulo: 'No se pueden guardar los cambios',
    mensajes,
    pie: pie ?? 'Corrige los datos antes de continuar.',
    severidad: 'warning',
  }
}

export function avisoErrorApi(error: unknown): AvisoGuardado {
  return {
    titulo: 'No se pudo guardar',
    mensajes: [mensajeDetalleGuardado(error)],
    severidad: 'error',
  }
}

export function mensajeDetalleGuardado(error: unknown): string {
  if (error instanceof ErrorApi) {
    if (error.status === 400) {
      return error.detail
    }

    const generico = 'Ocurrió un error al hablar con la API.'
    if (error.detail && error.detail !== generico) {
      return error.detail
    }

    if (error.status === 404) {
      return 'Recurso no encontrado.'
    }
    if (error.status === 503) {
      return 'Servicio no disponible.'
    }
    if (error.status === 500) {
      return 'Error interno.'
    }

    return error.detail
  }

  return mensajeError(error)
}
