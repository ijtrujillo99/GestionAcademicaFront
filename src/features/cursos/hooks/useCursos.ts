import { useQuery } from '@tanstack/react-query'
import { obtenerCursos } from '@/features/cursos/api/obtenerCursos'
import { clavesConsulta } from '@/shared/api/queryKeys'

export function useCursos() {
  return useQuery({
    queryKey: clavesConsulta.cursos,
    queryFn: obtenerCursos,
  })
}

export function useCurso(cursoId: number) {
  const consulta = useCursos()
  const curso = consulta.data?.find((item) => item.idCursoOfertado === cursoId)

  return {
    ...consulta,
    curso,
  }
}
