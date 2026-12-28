import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EstudianteFormDialog } from '@/features/estudiantes/components/EstudianteFormDialog'
import { renderWithProviders } from '@/test/renderWithProviders'
import { respuestaJson, urlDeFetch } from '@/test/http'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('EstudianteFormDialog', () => {
  it('muestra validación si se envía vacío', async () => {
    const usuario = userEvent.setup()
    renderWithProviders(
      <EstudianteFormDialog open onClose={() => undefined} />,
    )

    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('El carnet es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument()
  })

  it('envía el alta cuando los datos son válidos', async () => {
    const usuario = userEvent.setup()
    const onClose = vi.fn()
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL, init?: RequestInit) => {
      const url = urlDeFetch(entrada)
      if (url.includes('/api/estudiantes') && init?.method === 'POST') {
        return respuestaJson({
          idEstudiante: 41,
          carnet: '2026001',
          codigoPersona: null,
          nombre: 'Ana Pérez',
          sexo: 'F',
          correo: null,
          telefono: null,
          fechaNacimiento: null,
          activo: true,
        })
      }

      return respuestaJson({ title: 'Error', status: 500, detail: `Ruta no mockeada: ${url}` }, 500)
    })
    vi.stubGlobal('fetch', fetchMock)

    renderWithProviders(<EstudianteFormDialog open onClose={onClose} />)

    await usuario.type(screen.getByLabelText('Carnet'), '2026001')
    await usuario.type(screen.getByLabelText('Nombre'), 'Ana Pérez')
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled()
    })

    const llamadaAlta = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(llamadaAlta).toBeDefined()
    expect(JSON.parse(String(llamadaAlta?.[1]?.body))).toMatchObject({
      carnet: '2026001',
      nombre: 'Ana Pérez',
      sexo: 'F',
      activo: true,
    })
    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })
})
