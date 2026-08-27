import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router-dom'
import { useCursos } from '@/features/cursos/hooks/useCursos'
import { useAsignaturas } from '@/features/estructuraAcademica/hooks/useAsignaturas'
import { useAreas } from '@/features/estructuraAcademica/hooks/useAreas'
import { useCarreras } from '@/features/estructuraAcademica/hooks/useCarreras'
import { useAulas } from '@/features/ofertaAcademica/hooks/useAulas'
import { useDocentes } from '@/features/ofertaAcademica/hooks/useDocentes'
import { useGrupos } from '@/features/ofertaAcademica/hooks/useGrupos'
import { usePeriodos } from '@/features/ofertaAcademica/hooks/usePeriodos'
import { ResourceCard } from '@/shared/components/presentacion/ResourceCard'

function cantidad(n: number | undefined, una: string, varias: string) {
  if (n === undefined) {
    return undefined
  }
  return `${n} ${n === 1 ? una : varias}`
}

function Bloque({
  titulo,
  items,
}: {
  titulo: string
  items: { to: string; titulo: string; secundario?: string }[]
}) {
  return (
    <Stack spacing={1.5}>
      <Typography variant="h2">{titulo}</Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        {items.map((item) => (
          <ResourceCard
            key={item.to}
            to={item.to}
            titulo={item.titulo}
            secundario={item.secundario}
            accion="Ver"
          />
        ))}
      </Box>
    </Stack>
  )
}

export function AcademicoHubPage() {
  const areas = useAreas()
  const carreras = useCarreras()
  const asignaturas = useAsignaturas()
  const periodos = usePeriodos()
  const grupos = useGrupos()
  const aulas = useAulas()
  const docentes = useDocentes()
  const cursos = useCursos()

  const estructura = [
    {
      to: '/academico/areas',
      titulo: 'Áreas',
      secundario: cantidad(areas.data?.length, 'registrada', 'registradas'),
    },
    {
      to: '/academico/carreras',
      titulo: 'Carreras',
      secundario: cantidad(carreras.data?.length, 'registrada', 'registradas'),
    },
    { to: '/academico/planes-estudio', titulo: 'Planes' },
    {
      to: '/academico/asignaturas',
      titulo: 'Asignaturas',
      secundario: cantidad(asignaturas.data?.length, 'registrada', 'registradas'),
    },
  ]

  const oferta = [
    {
      to: '/academico/periodos',
      titulo: 'Períodos',
      secundario: cantidad(periodos.data?.length, 'registrado', 'registrados'),
    },
    {
      to: '/academico/grupos',
      titulo: 'Grupos',
      secundario: cantidad(grupos.data?.length, 'registrado', 'registrados'),
    },
    {
      to: '/academico/aulas',
      titulo: 'Aulas',
      secundario: cantidad(aulas.data?.length, 'registrada', 'registradas'),
    },
    {
      to: '/academico/docentes',
      titulo: 'Docentes',
      secundario: cantidad(docentes.data?.length, 'registrado', 'registrados'),
    },
    {
      to: '/academico/cursos-ofertados',
      titulo: 'Cursos ofertados',
      secundario: cantidad(cursos.data?.length, 'registrado', 'registrados'),
    },
  ]

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h1">Gestión académica</Typography>
        <Typography color="text.secondary">
          Estructura de la universidad y oferta de cursos. Distinto de Mis cursos y de la matrícula.
        </Typography>
      </div>
      <Bloque titulo="Estructura académica" items={estructura} />
      <Bloque titulo="Oferta académica" items={oferta} />
      <Button component={Link} to="/cursos" variant="text">
        Ver Mis cursos
      </Button>
    </Stack>
  )
}
