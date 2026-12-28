import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CursosPage } from '@/features/cursos/pages/CursosPage'
import { renderWithProviders } from '@/test/renderWithProviders'
import { respuestaJson, urlDeFetch } from '@/test/http'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const cursoEjemplo = {
  idCursoOfertado: 7,
  asignatura: 'Bases de datos',
  grupo: '1M1-CO',
  idCarrera: 1,
  carrera: 'Ingeniería en Sistemas',
  docente: 'Docente Ejemplo',
  aula: 'A-12',
  inscripciones: 18,
  horarios: [],
}

describe('CursosPage', () => {
  it('muestra el estado de carga mientras llega la lista', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    )

    renderWithProviders(<CursosPage />, { ruta: '/cursos' })

    expect(screen.getByText('Cargando cursos…')).toBeInTheDocument()
  })

  it('pinta los cursos mockeados que devuelve la API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (entrada: RequestInfo | URL) => {
        const url = urlDeFetch(entrada)
        if (url.includes('/api/cursos-ofertados')) {
          return respuestaJson([cursoEjemplo])
        }
        return respuestaJson({ title: 'Error', status: 500, detail: `Ruta no mockeada: ${url}` }, 500)
      }),
    )

    renderWithProviders(<CursosPage />, { ruta: '/cursos' })

    expect(await screen.findByText('Bases de datos')).toBeInTheDocument()
    expect(screen.getByText('1 curso')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Abrir curso Bases de datos' })).toHaveAttribute(
      'href',
      '/cursos/7',
    )
  })

  it('muestra el detail de ProblemDetails si la consulta falla', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respuestaJson(
          {
            title: 'Servicio no disponible',
            status: 503,
            detail: 'No hay conexión con SQL Server.',
          },
          503,
        ),
      ),
    )

    renderWithProviders(<CursosPage />, { ruta: '/cursos' })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No hay conexión con SQL Server.',
    )
  })
})
