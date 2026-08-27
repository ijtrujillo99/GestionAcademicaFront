import { config } from '@/app/config'
import { errorDesdeRespuesta } from '@/shared/api/errors'

function urlAbsoluta(ruta: string): string {
  const normalizada = ruta.startsWith('/') ? ruta : `/${ruta}`
  const origen = config.apiOrigen.replace(/\/$/, '')
  return `${origen}${normalizada}`
}

async function requestJson<T>(ruta: string, init?: RequestInit): Promise<T> {
  const respuesta = await fetch(urlAbsoluta(ruta), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!respuesta.ok) {
    throw await errorDesdeRespuesta(respuesta)
  }

  if (respuesta.status === 204) {
    return undefined as T
  }

  return (await respuesta.json()) as T
}

export const api = {
  get: <T>(ruta: string) => requestJson<T>(ruta),
  post: <T>(ruta: string, cuerpo: unknown) =>
    requestJson<T>(ruta, { method: 'POST', body: JSON.stringify(cuerpo) }),
  put: <T>(ruta: string, cuerpo: unknown) =>
    requestJson<T>(ruta, { method: 'PUT', body: JSON.stringify(cuerpo) }),
}
