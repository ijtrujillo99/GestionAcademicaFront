import type { CursoOfertadoResumen } from '@/features/cursos/types'

export function etiquetaCurso(
  curso: Pick<CursoOfertadoResumen, 'asignatura' | 'grupo' | 'carrera'>,
): string {
  return [curso.asignatura, curso.grupo, curso.carrera].filter(Boolean).join(' · ')
}
