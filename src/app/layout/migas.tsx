import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { useMemo } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { useEtiquetasMiga, type EtiquetasMiga } from '@/app/layout/migasContexto'

type Miga = {
  etiqueta: string
  to?: string
}

function segmentoCurso(pathname: string): string | undefined {
  const match = pathname.match(/^\/cursos\/(\d+)/)
  return match?.[1]
}

function migasDeRuta(pathname: string, etiquetas: EtiquetasMiga): Miga[] {
  if (pathname === '/cursos' || pathname === '/estudiantes' || pathname === '/academico' || pathname === '/academico/') {
    return []
  }

  if (pathname.startsWith('/estudiantes/')) {
    return [
      { etiqueta: 'Estudiantes', to: '/estudiantes' },
      { etiqueta: etiquetas.estudiante ?? 'Ficha' },
    ]
  }

  const cursoId = segmentoCurso(pathname)
  if (cursoId) {
    const baseCurso = `/cursos/${cursoId}`
    const migas: Miga[] = [
      { etiqueta: 'Mis cursos', to: '/cursos' },
      { etiqueta: etiquetas.curso ?? 'Curso', to: baseCurso },
    ]

    if (pathname.includes('/clases/')) {
      migas.push({ etiqueta: 'Asistencia', to: `${baseCurso}/clases` }, { etiqueta: 'Sesión' })
      return migas
    }
    if (pathname.endsWith('/clases')) {
      migas.push({ etiqueta: 'Asistencia' })
      return migas
    }
    if (pathname.endsWith('/estudiantes')) {
      migas.push({ etiqueta: 'Estudiantes' })
      return migas
    }
    if (/\/evaluaciones\/parcial\/\d+/.test(pathname)) {
      migas.push(
        { etiqueta: 'Evaluaciones', to: `${baseCurso}/evaluaciones` },
        { etiqueta: etiquetas.parcial ?? 'Parcial' },
      )
      return migas
    }
    if (/\/evaluaciones\/\d+\/calificaciones/.test(pathname)) {
      migas.push({ etiqueta: 'Evaluaciones', to: `${baseCurso}/evaluaciones` })
      if (etiquetas.parcial) {
        migas.push({ etiqueta: etiquetas.parcial })
      }
      migas.push({ etiqueta: etiquetas.evaluacion ?? 'Calificaciones' })
      return migas
    }
    if (pathname.endsWith('/evaluaciones')) {
      migas.push({ etiqueta: 'Evaluaciones' })
      return migas
    }
    if (pathname.includes('/reportes/')) {
      const reportes: Record<string, string> = {
        'asistencia-estudiante': 'Asistencia por estudiante',
        'asistencia-sesion': 'Asistencia por sesión',
        'asistencia-semanal': 'Asistencia semanal',
        calificaciones: 'Calificaciones',
        'evaluaciones-semestre': 'Evaluaciones del semestre',
        'acumulado-notas': 'Acumulado de notas',
        'situacion-academica': 'Situación académica',
      }
      const clave = pathname.split('/reportes/')[1] ?? ''
      migas.push(
        { etiqueta: 'Reportes', to: `${baseCurso}/reportes` },
        { etiqueta: reportes[clave] ?? 'Reporte' },
      )
      return migas
    }
    if (pathname.endsWith('/reportes')) {
      migas.push({ etiqueta: 'Reportes' })
      return migas
    }

    return migas
  }

  if (pathname.startsWith('/academico/')) {
    const catalogo: Record<string, string> = {
      areas: 'Áreas',
      carreras: 'Carreras',
      'planes-estudio': 'Planes',
      asignaturas: 'Asignaturas',
      periodos: 'Períodos',
      grupos: 'Grupos',
      aulas: 'Aulas',
      docentes: 'Docentes',
      'cursos-ofertados': 'Cursos ofertados',
    }
    const migas: Miga[] = [{ etiqueta: 'Académico', to: '/academico' }]

    if (/\/planes-estudio\/\d+\/asignaturas/.test(pathname)) {
      migas.push(
        { etiqueta: 'Planes', to: '/academico/planes-estudio' },
        { etiqueta: etiquetas.plan ?? 'Plan' },
      )
      return migas
    }
    if (/\/cursos-ofertados\/\d+\/horarios/.test(pathname)) {
      migas.push(
        { etiqueta: 'Cursos ofertados', to: '/academico/cursos-ofertados' },
        { etiqueta: 'Horarios' },
      )
      return migas
    }

    const clave = pathname.replace('/academico/', '').split('/')[0] ?? ''
    if (catalogo[clave]) {
      migas.push({ etiqueta: catalogo[clave] })
    }
    return migas
  }

  return []
}

export function Migas() {
  const theme = useTheme()
  const compacta = useMediaQuery(theme.breakpoints.down('md'))
  const { pathname } = useLocation()
  const etiquetas = useEtiquetasMiga()
  const items = useMemo(() => migasDeRuta(pathname, etiquetas), [etiquetas, pathname])

  if (items.length < 2) {
    return null
  }

  return (
    <Breadcrumbs
      aria-label="Migas de navegación"
      maxItems={compacta ? 2 : 8}
      sx={{ mb: 2 }}
    >
      {items.map((miga, indice) => {
        const ultima = indice === items.length - 1
        if (ultima || !miga.to) {
          return (
            <Typography key={`${miga.etiqueta}-${indice}`} color="text.primary" variant="body2">
              {miga.etiqueta}
            </Typography>
          )
        }
        return (
          <Link
            key={miga.to}
            component={RouterLink}
            to={miga.to}
            underline="hover"
            color="inherit"
            variant="body2"
          >
            {miga.etiqueta}
          </Link>
        )
      })}
    </Breadcrumbs>
  )
}
