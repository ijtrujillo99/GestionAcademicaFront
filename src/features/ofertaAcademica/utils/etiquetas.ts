import type { Grupo } from '@/features/ofertaAcademica/types'

export function etiquetaGrupo(grupo: Grupo): string {
  const carrera = grupo.carrera?.trim() || 'Sin carrera'
  return `${grupo.codigoGrupo} · ${carrera} · ${grupo.anio}-${grupo.semestre}`
}

export function etiquetaPeriodo(anio: number, semestre: number): string {
  return `${anio}-${semestre}`
}

export function fechaSoloDia(valor: string): string {
  return valor.slice(0, 10)
}
