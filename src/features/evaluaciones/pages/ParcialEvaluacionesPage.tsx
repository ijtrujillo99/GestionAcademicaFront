import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEtiquetaMiga } from '@/app/layout/migasContexto'
import { EvaluacionFormDialog } from '@/features/evaluaciones/components/EvaluacionFormDialog'
import { useParcialesConDetalle, useParcialEvaluaciones } from '@/features/evaluaciones/hooks/useParciales'
import { formatearPuntaje } from '@/features/evaluaciones/utils/notas'
import { etiquetaTipo, tiposDesdeParciales } from '@/features/evaluaciones/utils/tipos'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { sxAccionDiscreta } from '@/shared/components/presentacion/estilos'
import { ResourceCard } from '@/shared/components/presentacion/ResourceCard'

export function ParcialEvaluacionesPage() {
  const { cursoId, parcialId } = useParams()
  const idCurso = Number(cursoId)
  const idParcial = Number(parcialId)
  const { data, isPending, isError, error } = useParcialEvaluaciones(idParcial)
  const { detalles } = useParcialesConDetalle(idCurso)
  const [nuevo, setNuevo] = useState(false)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  useEtiquetaMiga('parcial', data?.nombre)

  if (!Number.isFinite(idParcial) || idParcial <= 0) {
    return <ErrorCarga error={new Error('Parcial no válido')} />
  }

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando evaluaciones del parcial…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  const evaluaciones = [...(data.evaluaciones ?? [])].sort((a, b) => a.orden - b.orden)
  const hayTipos = tiposDesdeParciales([data, ...detalles]).length > 0

  return (
    <Stack spacing={1.5}>
      <div>
        <Typography variant="h2">{data.nombre}</Typography>
        <Typography color="text.secondary">
          {formatearPuntaje(data.sumaPuntajes)} / {formatearPuntaje(data.puntajeMaximo)} puntos
        </Typography>
      </div>
      {!hayTipos ? (
        <Typography color="text.secondary">
          No hay tipos de evaluación en este curso todavía. No se puede crear una evaluación nueva.
        </Typography>
      ) : null}
      <Button
        variant="contained"
        startIcon={<AddOutlinedIcon />}
        disabled={!hayTipos}
        onClick={() => setNuevo(true)}
      >
        Nueva evaluación
      </Button>
      {evaluaciones.length === 0 ? (
        <Typography color="text.secondary">Este parcial aún no tiene evaluaciones.</Typography>
      ) : (
        evaluaciones.map((item) => (
          <ResourceCard
            key={item.idEvaluacion}
            titulo={item.nombre}
            destacado={`${formatearPuntaje(item.puntajeMaximo)} puntos`}
            secundario={[
              etiquetaTipo(item.tipo ?? '', item.idTipoEvaluacion),
              item.semana !== null ? `Semana ${item.semana}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            estado={
              item.esObligatoria ? (
                <Chip size="small" label="Obligatoria" color="info" sx={{ height: 22, fontSize: '0.75rem' }} />
              ) : undefined
            }
            acciones={
              <>
                <Button size="small" onClick={() => setEditandoId(item.idEvaluacion)} sx={sxAccionDiscreta}>
                  Editar
                </Button>
                <Button
                  size="small"
                  component={Link}
                  to={`/cursos/${idCurso}/evaluaciones/${item.idEvaluacion}/calificaciones`}
                  sx={sxAccionDiscreta}
                >
                  Calificaciones →
                </Button>
              </>
            }
          />
        ))
      )}
      {nuevo ? (
        <EvaluacionFormDialog
          open
          cursoId={idCurso}
          parcialId={idParcial}
          ordenSugerido={evaluaciones.length + 1}
          onClose={() => setNuevo(false)}
          onGuardado={() => setAviso('Evaluación creada.')}
        />
      ) : null}
      {editandoId ? (
        <EvaluacionFormDialog
          open
          cursoId={idCurso}
          parcialId={idParcial}
          idEvaluacion={editandoId}
          ordenSugerido={evaluaciones.length + 1}
          onClose={() => setEditandoId(null)}
          onGuardado={() => setAviso('Evaluación actualizada.')}
        />
      ) : null}
      <Snackbar
        open={aviso !== null}
        autoHideDuration={3000}
        onClose={() => setAviso(null)}
        message={aviso}
      />
    </Stack>
  )
}
