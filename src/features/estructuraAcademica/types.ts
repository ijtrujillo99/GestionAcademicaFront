export type AreaConocimiento = {
  idAreaConocimiento: number
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type AreaEscritura = {
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type Carrera = {
  idCarrera: number
  idAreaConocimiento: number
  area: string | null
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type CarreraEscritura = {
  idAreaConocimiento: number
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type Asignatura = {
  idAsignatura: number
  codigo: string | null
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type AsignaturaEscritura = {
  codigo: string | null
  nombre: string
  descripcion: string | null
  activo: boolean
}

export type PlanEstudio = {
  idPlanEstudio: number
  idCarrera: number
  nombre: string
  anioInicio: number
  activo: boolean
}

export type PlanEstudioEscritura = {
  nombre: string
  anioInicio: number
  activo: boolean
}

export type PlanDetalle = {
  idPlanDetalle: number
  idPlanEstudio: number
  idAsignatura: number
  codigo: string | null
  asignatura: string | null
  semestrePlan: number
  creditos: number
  horasTeoria: number | null
  horasPractica: number | null
  orden: number | null
  esElectiva: boolean
}

export type PlanDetalleEscritura = {
  idAsignatura: number
  semestrePlan: number
  creditos: number
  horasTeoria: number | null
  horasPractica: number | null
  orden: number | null
  esElectiva: boolean
}
