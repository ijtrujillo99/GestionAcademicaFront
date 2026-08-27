import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { useCursos } from '@/features/cursos/hooks/useCursos'
import { HorarioFormDialog } from '@/features/ofertaAcademica/components/HorarioFormDialog'
import { useHorariosDelCurso } from '@/features/ofertaAcademica/hooks/useHorarios'
import type { Horario } from '@/features/ofertaAcademica/types'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { horaCorta, nombreDiaLargo } from '@/shared/utils/fechas'

export function HorariosCursoPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const cursos = useCursos()
  const horarios = useHorariosDelCurso(idCurso)
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Horario | null>(null)

  if (!Number.isFinite(idCurso) || idCurso <= 0) {
    return <ErrorCarga error={new Error('Curso no válido')} />
  }

  if (cursos.isPending || horarios.isPending) {
    return <EstadoCarga etiqueta="Cargando horarios…" />
  }

  if (horarios.isError) {
    return <ErrorCarga error={horarios.error} />
  }

  const curso = cursos.data?.find((item) => item.idCursoOfertado === idCurso)
  const filas = [...(horarios.data ?? [])].sort(
    (a, b) => a.diaSemana - b.diaSemana || a.horaInicio.localeCompare(b.horaInicio),
  )

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo={`Horarios${curso ? ` · ${curso.asignatura}` : ''}`}
        descripcion="Sin estado Activo. El día se muestra por nombre (1 = lunes)."
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nuevo horario
      </Button>
      {filas.length === 0 ? (
        <Typography color="text.secondary">Este curso aún no tiene horarios.</Typography>
      ) : (
        <ListaCompacta>
          {filas.map((item) => (
            <RecursoFila
              key={item.idHorario}
              titulo={nombreDiaLargo(item.diaSemana)}
              destacado={`${horaCorta(item.horaInicio)} – ${horaCorta(item.horaFin)}`}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? (
        <HorarioFormDialog open idCurso={idCurso} onClose={() => setNuevo(false)} />
      ) : null}
      {editando ? (
        <HorarioFormDialog
          open
          idCurso={idCurso}
          inicial={editando}
          onClose={() => setEditando(null)}
        />
      ) : null}
    </Stack>
  )
}
