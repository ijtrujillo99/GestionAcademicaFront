import { useQueries } from '@tanstack/react-query'
import { useCursos } from '@/features/cursos/hooks/useCursos'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { obtenerInscripciones } from '@/features/estudiantes/api/obtenerInscripciones'
import type { EstadoInscripcion, InscripcionFila } from '@/features/estudiantes/types'
import { clavesConsulta } from '@/shared/api/queryKeys'

export type InscripcionDeEstudiante = {
  curso: CursoOfertadoResumen
  fila: InscripcionFila
  estados: EstadoInscripcion[]
}

export function useInscripcionesDeEstudiante(idEstudiante: number) {
  const cursos = useCursos()
  const ofertas = cursos.data ?? []

  const consultas = useQueries({
    queries: ofertas.map((curso) => ({
      queryKey: clavesConsulta.inscripciones(curso.idCursoOfertado),
      queryFn: () => obtenerInscripciones(curso.idCursoOfertado),
      enabled: cursos.isSuccess,
    })),
  })

  const isPending = cursos.isPending || consultas.some((consulta) => consulta.isPending)
  const isError = cursos.isError || consultas.some((consulta) => consulta.isError)
  const error = cursos.error ?? consultas.find((consulta) => consulta.error)?.error

  const inscripciones: InscripcionDeEstudiante[] = []
  for (const [indice, curso] of ofertas.entries()) {
    const lista = consultas[indice]?.data
    if (!lista) {
      continue
    }

    const fila = lista.filas.find((item) => item.idEstudiante === idEstudiante)
    if (fila) {
      inscripciones.push({ curso, fila, estados: lista.estados })
    }
  }

  return {
    inscripciones,
    isPending,
    isError,
    error,
    cursos: ofertas,
  }
}
