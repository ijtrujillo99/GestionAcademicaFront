const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const
const DIAS_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const

export function fechaCorta(valor: string): string {
  const fecha = extraerFecha(valor)
  return fecha.toLocaleDateString('es-NI', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function esHoy(valor: string): boolean {
  const fecha = extraerFecha(valor)
  const hoy = new Date()
  return (
    fecha.getFullYear() === hoy.getFullYear() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getDate() === hoy.getDate()
  )
}

export function fechaIsoLocal(fecha = new Date()): string {
  const año = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${año}-${mes}-${dia}`
}

/** API: 1 = lunes … 7 = domingo. JS: 0 = domingo. */
export function diaSemanaDesdeFecha(valor: string): number {
  const js = extraerFecha(valor).getDay()
  return js === 0 ? 7 : js
}

export function nombreDiaCorto(diaSemana: number): string {
  return DIAS_CORTOS[diaSemana - 1] ?? ''
}

export function nombreDiaLargo(diaSemana: number): string {
  return DIAS_LARGOS[diaSemana - 1] ?? ''
}

export function minutosDesdeHora(valor: string): number {
  const [horas, minutos] = horaCorta(valor).split(':').map(Number)
  return horas * 60 + minutos
}

export function horaCorta(valor: string): string {
  return valor.slice(0, 5)
}

/** Convierte `HH:mm` o `HH:mm:ss` al formato que espera la API. */
export function horaConSegundos(valor: string): string {
  return `${horaCorta(valor)}:00`
}

export function etiquetaTema(tema: string | null | undefined): string {
  const recortado = tema?.trim()
  return recortado ? recortado : 'Sin tema'
}

function extraerFecha(valor: string): Date {
  const soloFecha = valor.slice(0, 10)
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(soloFecha)
  if (!partes) {
    return new Date(valor)
  }

  return new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))
}
