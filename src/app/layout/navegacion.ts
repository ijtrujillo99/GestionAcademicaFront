export const ANCHO_BARRA = 248
export const ANCHO_BARRA_COMPACTA = 72
export const ALTO_NAV_INFERIOR = 56

export type ItemNav = {
  to: string
  etiqueta: string
}

export const estructuraAcademica: ItemNav[] = [
  { to: '/academico/areas', etiqueta: 'Áreas' },
  { to: '/academico/carreras', etiqueta: 'Carreras' },
  { to: '/academico/planes-estudio', etiqueta: 'Planes' },
  { to: '/academico/asignaturas', etiqueta: 'Asignaturas' },
]

export const ofertaAcademica: ItemNav[] = [
  { to: '/academico/periodos', etiqueta: 'Períodos' },
  { to: '/academico/grupos', etiqueta: 'Grupos' },
  { to: '/academico/aulas', etiqueta: 'Aulas' },
  { to: '/academico/docentes', etiqueta: 'Docentes' },
  { to: '/academico/cursos-ofertados', etiqueta: 'Cursos ofertados' },
]

export type SeccionPrincipal = 'cursos' | 'estudiantes' | 'academico'

export function seccionPrincipal(pathname: string): SeccionPrincipal | null {
  if (pathname.startsWith('/cursos')) {
    return 'cursos'
  }
  if (pathname.startsWith('/estudiantes')) {
    return 'estudiantes'
  }
  if (pathname.startsWith('/academico')) {
    return 'academico'
  }
  return null
}

export function rutaActiva(pathname: string, to: string): boolean {
  if (to === '/cursos') {
    return pathname === '/cursos' || pathname.startsWith('/cursos/')
  }
  if (to === '/estudiantes') {
    return pathname === '/estudiantes' || pathname.startsWith('/estudiantes/')
  }
  if (to === '/academico') {
    return pathname === '/academico' || pathname === '/academico/'
  }
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function esRutaEstructura(pathname: string): boolean {
  return estructuraAcademica.some((item) => rutaActiva(pathname, item.to))
}

export function esRutaOferta(pathname: string): boolean {
  return ofertaAcademica.some((item) => rutaActiva(pathname, item.to))
}

export function destinoSeccion(seccion: SeccionPrincipal): string {
  if (seccion === 'cursos') {
    return '/cursos'
  }
  if (seccion === 'estudiantes') {
    return '/estudiantes'
  }
  return '/academico'
}
