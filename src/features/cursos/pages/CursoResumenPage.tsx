import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined'
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import MeetingRoomOutlinedIcon from '@mui/icons-material/MeetingRoomOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useParams } from 'react-router-dom'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { formatearHorarios } from '@/features/cursos/utils/horarios'
import { DetailCard } from '@/shared/components/presentacion/DetailCard'

export function CursoResumenPage() {
  const { cursoId } = useParams()
  const id = Number(cursoId)
  const { curso } = useCurso(id)

  if (!curso) {
    return null
  }

  const horario = formatearHorarios(curso.horarios ?? [])

  return (
    <Stack spacing={1.5}>
      <DetailCard>
        <Stack spacing={0.75}>
          {curso.carrera ? (
            <Typography variant="body2" color="text.secondary">
              {curso.carrera}
            </Typography>
          ) : null}
          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MeetingRoomOutlinedIcon fontSize="small" /> {curso.aula}
          </Typography>
          <Typography
            component={Link}
            to={`/cursos/${id}/estudiantes`}
            variant="body2"
            color="text.secondary"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              textDecoration: 'none',
            }}
          >
            <GroupsOutlinedIcon fontSize="small" /> {curso.inscripciones} inscritos
          </Typography>
          {horario ? (
            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ScheduleOutlinedIcon fontSize="small" /> {horario}
            </Typography>
          ) : null}
        </Stack>
      </DetailCard>

      <Button
        component={Link}
        to={`/cursos/${id}/clases`}
        variant="contained"
        size="large"
        startIcon={<HowToRegOutlinedIcon />}
      >
        Pasar lista
      </Button>
      <Button
        component={Link}
        to={`/cursos/${id}/estudiantes`}
        variant="outlined"
        size="large"
        startIcon={<GroupsOutlinedIcon />}
      >
        Estudiantes
      </Button>
      <Button
        component={Link}
        to={`/cursos/${id}/evaluaciones`}
        variant="outlined"
        size="large"
        startIcon={<AssignmentOutlinedIcon />}
      >
        Evaluaciones
      </Button>
      <Button
        component={Link}
        to={`/cursos/${id}/reportes`}
        variant="outlined"
        size="large"
        startIcon={<InsightsOutlinedIcon />}
      >
        Reportes
      </Button>
    </Stack>
  )
}
