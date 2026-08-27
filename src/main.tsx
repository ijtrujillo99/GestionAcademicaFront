import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import { AppProviders } from '@/app/providers/AppProviders'
import { router } from '@/app/router'
import './index.css'

registerSW({ immediate: true })

const raiz = document.getElementById('root')
if (!raiz) {
  throw new Error('No se encontró #root')
}

createRoot(raiz).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
