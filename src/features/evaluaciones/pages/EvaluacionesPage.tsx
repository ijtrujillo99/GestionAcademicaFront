import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useParams } from 'react-router-dom'
import { useParcialesConDetalle } from '@/features/evaluaciones/hooks/useParciales'
import { formatearPuntaje } from '@/features/evaluaciones/utils/notas'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { ResourceCard } from '@/shared/components/presentacion/ResourceCard'

export function EvaluacionesPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const { parciales, detalles, isPending, isError, error } = useParcialesConDetalle(idCurso)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando evaluaciones…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  const ordenados = [...parciales].sort((a, b) => a.orden - b.orden)

  return (
    <Stack spacing={1.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        useFlexGap
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
      >
        <div>
          <Typography variant="h2">Evaluaciones</Typography>
          <Typography color="text.secondary">
            Elige un parcial para ver sus evaluaciones y cargar calificaciones.
          </Typography>
        </div>
        <Button
          variant="outlined"
          component={Link}
          to={`/cursos/${idCurso}/reportes/evaluaciones-semestre`}
          sx={{ flexShrink: 0 }}
        >
          Reporte del semestre
        </Button>
      </Stack>
      {ordenados.length === 0 ? (
        <Typography color="text.secondary">Este curso no tiene parciales.</Typography>
      ) : (
        ordenados.map((parcial) => {
          const detalle = detalles.find((item) => item.idParcial === parcial.idParcial)
          const suma = detalle?.sumaPuntajes
          const maximo = detalle?.puntajeMaximo ?? parcial.puntajeMaximo
          const cantidad = detalle?.evaluaciones.length ?? parcial.evaluaciones
          const puntos =
            suma === undefined
              ? `${formatearPuntaje(maximo)} puntos`
              : `${formatearPuntaje(suma)} / ${formatearPuntaje(maximo)} puntos`

          return (
            <ResourceCard
              key={parcial.idParcial}
              to={`/cursos/${idCurso}/evaluaciones/parcial/${parcial.idParcial}`}
              titulo={parcial.nombre}
              destacado={puntos}
              secundario={`${cantidad} ${cantidad === 1 ? 'evaluación' : 'evaluaciones'}`}
              accion="Ver evaluaciones"
            />
          )
        })
      )}
    </Stack>
  )
}
