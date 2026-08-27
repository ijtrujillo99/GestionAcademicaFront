import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type EtiquetasMiga = {
  curso?: string
  parcial?: string
  evaluacion?: string
  estudiante?: string
  plan?: string
}

const ContextoMigas = createContext<{
  etiquetas: EtiquetasMiga
  definir: (parcial: Partial<EtiquetasMiga>) => void
}>({
  etiquetas: {},
  definir: () => undefined,
})

export function ProveedorMigas({ children }: { children: ReactNode }) {
  const [etiquetas, setEtiquetas] = useState<EtiquetasMiga>({})
  const definir = useCallback((parcial: Partial<EtiquetasMiga>) => {
    setEtiquetas((actual) => ({ ...actual, ...parcial }))
  }, [])

  return (
    <ContextoMigas.Provider value={{ etiquetas, definir }}>{children}</ContextoMigas.Provider>
  )
}

export function useEtiquetasMiga() {
  return useContext(ContextoMigas).etiquetas
}

export function useEtiquetaMiga(clave: keyof EtiquetasMiga, valor: string | undefined) {
  const { definir } = useContext(ContextoMigas)

  useEffect(() => {
    if (!valor) {
      return
    }
    definir({ [clave]: valor })
    return () => definir({ [clave]: undefined })
  }, [clave, definir, valor])
}
