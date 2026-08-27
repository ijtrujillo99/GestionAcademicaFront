import type { HorarioCurso } from '@/features/cursos/types'
import { diaSemanaDesdeFecha, horaCorta, nombreDiaCorto } from '@/shared/utils/fechas'

export function formatearHorarios(horarios: HorarioCurso[]): string {
  if (horarios.length === 0) {
    return ''
  }

  const grupos = new Map<string, number[]>()
  for (const horario of horarios) {
    const franja = `${horaCorta(horario.horaInicio)}–${horaCorta(horario.horaFin)}`
    const dias = grupos.get(franja) ?? []
    dias.push(horario.diaSemana)
    grupos.set(franja, dias)
  }

  return [...grupos.entries()]
    .map(([franja, dias]) => {
      const nombres = [...new Set(dias)]
        .sort((a, b) => a - b)
        .map(nombreDiaCorto)
        .filter(Boolean)
        .join(', ')
      return `${nombres} · ${franja}`
    })
    .join(' · ')
}

export function fechaCoincideConHorario(fecha: string, horarios: HorarioCurso[]): boolean {
  if (horarios.length === 0) {
    return true
  }

  const dia = diaSemanaDesdeFecha(fecha)
  return horarios.some((horario) => horario.diaSemana === dia)
}
