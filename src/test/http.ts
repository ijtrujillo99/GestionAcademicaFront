export function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: {
      'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json',
    },
  })
}

export function urlDeFetch(entrada: RequestInfo | URL): string {
  if (typeof entrada === 'string') {
    return entrada
  }

  if (entrada instanceof URL) {
    return entrada.toString()
  }

  return entrada.url
}
