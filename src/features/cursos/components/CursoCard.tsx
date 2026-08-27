import MeetingRoomOutlinedIcon from '@mui/icons-material/MeetingRoomOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { formatearHorarios } from '@/features/cursos/utils/horarios'
import { ResourceCard, type RecursoDetalle } from '@/shared/components/presentacion/ResourceCard'

export function CursoCard({ curso }: { curso: CursoOfertadoResumen }) {
  const horario = formatearHorarios(curso.horarios ?? [])
  const secundario = [curso.carrera, curso.grupo].filter(Boolean).join(' · ')
  const inscritos =
    curso.inscripciones === 1 ? '1 inscrito' : `${curso.inscripciones} inscritos`

  const detalles: RecursoDetalle[] = []
  if (curso.docente) {
    detalles.push({ icono: <PersonOutlinedIcon />, texto: curso.docente })
  }
  if (curso.aula) {
    detalles.push({ icono: <MeetingRoomOutlinedIcon />, texto: curso.aula })
  }
  if (horario) {
    detalles.push({ icono: <ScheduleOutlinedIcon />, texto: horario })
  }

  return (
    <ResourceCard
      to={`/cursos/${curso.idCursoOfertado}`}
      titulo={curso.asignatura}
      secundario={secundario || undefined}
      destacado={inscritos}
      detalles={detalles}
      accion="Abrir curso"
      ariaLabel={`Abrir curso ${curso.asignatura}`}
    />
  )
}
