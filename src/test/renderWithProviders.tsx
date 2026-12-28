import { ThemeProvider } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { tema } from '@/app/theme'

type OpcionesRender = Omit<RenderOptions, 'wrapper'> & {
  ruta?: string
}

function crearQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

export function renderWithProviders(ui: ReactElement, opciones: OpcionesRender = {}) {
  const { ruta = '/', ...resto } = opciones
  const queryClient = crearQueryClient()

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={tema}>
          <MemoryRouter initialEntries={[ruta]}>{children}</MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>
    )
  }

  return {
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...resto }),
  }
}
