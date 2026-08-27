import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEtiquetaMiga } from '@/app/layout/migasContexto'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

type TabCurso = 'resumen' | 'asistencia' | 'estudiantes' | 'evaluaciones' | 'reportes'

function tabDesdeRuta(pathname: string): TabCurso {
  if (pathname.includes('/clases')) {
    return 'asistencia'
  }
  if (pathname.includes('/estudiantes')) {
    return 'estudiantes'
  }
  if (pathname.includes('/evaluaciones')) {
    return 'evaluaciones'
  }
  if (pathname.includes('/reportes')) {
    return 'reportes'
  }
  return 'resumen'
}

export function CursoLayout() {
  const { cursoId } = useParams()
  const id = Number(cursoId)
  const { curso, isPending, isError, error } = useCurso(id)
  const location = useLocation()
  const navigate = useNavigate()
  const tab = tabDesdeRuta(location.pathname)
  const pasandoLista = /\/clases\/\d+/.test(location.pathname)
  useEtiquetaMiga('curso', curso?.asignatura)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando curso…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  if (!curso) {
    return <ErrorCarga error={new Error(`No se encontró el curso ${id}.`)} />
  }

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h1" noWrap>
          {curso.asignatura}
        </Typography>
        <Typography color="text.secondary">
          {[curso.carrera, curso.grupo, curso.docente].filter(Boolean).join(' · ')}
        </Typography>
      </Box>

      {pasandoLista ? null : (
        <Tabs
          value={tab}
          onChange={(_, siguiente: TabCurso) => {
            if (siguiente === 'resumen') {
              navigate(`/cursos/${id}`)
              return
            }
            if (siguiente === 'asistencia') {
              navigate(`/cursos/${id}/clases`)
              return
            }
            navigate(`/cursos/${id}/${siguiente}`)
          }}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="resumen" label="Resumen" />
          <Tab value="asistencia" label="Asistencia" />
          <Tab value="estudiantes" label="Estudiantes" />
          <Tab value="evaluaciones" label="Evaluaciones" />
          <Tab value="reportes" label="Reportes" />
        </Tabs>
      )}

      <Outlet />
    </Box>
  )
}
