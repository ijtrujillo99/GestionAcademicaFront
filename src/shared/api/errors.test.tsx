import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorCarga } from '@/shared/components/EstadoCarga'
import { api } from '@/shared/api/client'
import {
  ErrorApi,
  errorDesdeRespuesta,
  mensajeError,
} from '@/shared/api/errors'
import { renderWithProviders } from '@/test/renderWithProviders'
import { respuestaJson } from '@/test/http'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('manejo de errores de la API', () => {
  it('extrae ProblemDetails.detail de una respuesta de error', async () => {
    const respuesta = respuestaJson(
      {
        type: 'https://httpstatuses.com/400',
        title: 'Regla de negocio',
        status: 400,
        detail: 'La suma de puntajes (65.00) supera el máximo del parcial (50.00).',
      },
      400,
    )

    const error = await errorDesdeRespuesta(respuesta)

    expect(error).toBeInstanceOf(ErrorApi)
    expect(error.detail).toBe(
      'La suma de puntajes (65.00) supera el máximo del parcial (50.00).',
    )
    expect(mensajeError(error)).toBe(
      'La suma de puntajes (65.00) supera el máximo del parcial (50.00).',
    )
  })

  it('usa un texto genérico si ProblemDetails.detail viene vacío', async () => {
    const error = await errorDesdeRespuesta(
      respuestaJson({ title: 'Error', status: 500, detail: '   ' }, 500),
    )

    expect(error.detail).toBe('Ocurrió un error al hablar con la API.')
    expect(mensajeError(error)).toBe('Ocurrió un error al hablar con la API.')
  })

  it('no rompe si el cuerpo no es JSON', async () => {
    const error = await errorDesdeRespuesta(
      new Response('fallo interno', { status: 502 }),
    )

    expect(error.detail).toBe('fallo interno')
    expect(mensajeError(error)).toBe('fallo interno')
  })

  it('traduce un fallo de red a un mensaje usable en la UI', () => {
    expect(mensajeError(new TypeError('Failed to fetch'))).toBe(
      'No se pudo conectar con la API. ¿Está en ejecución?',
    )
    expect(mensajeError('boom')).toBe('Ocurrió un error inesperado.')
  })

  it('el cliente HTTP lanza ErrorApi con el detail del ProblemDetails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respuestaJson(
          {
            title: 'Regla de negocio',
            status: 400,
            detail: 'El carnet ya está registrado.',
          },
          400,
        ),
      ),
    )

    await expect(api.get('/api/estudiantes/1')).rejects.toMatchObject({
      name: 'ErrorApi',
      detail: 'El carnet ya está registrado.',
    })
  })

  it('ErrorCarga muestra el detail sin romper la pantalla', () => {
    const error = new ErrorApi(
      { title: 'Regla de negocio', status: 400, detail: 'La inscripción está retirada.' },
      400,
    )

    renderWithProviders(<ErrorCarga error={error} />)

    expect(screen.getByRole('alert')).toHaveTextContent('La inscripción está retirada.')
  })

  it('ErrorCarga muestra el mensaje de conexión si fetch falla', () => {
    renderWithProviders(<ErrorCarga error={new TypeError('Failed to fetch')} />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo conectar con la API. ¿Está en ejecución?',
    )
  })
})
