import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useParams } from 'react-router-dom'
import { InscripcionFilaItem } from '@/features/estudiantes/components/InscripcionFilaItem'
import { useInscripciones } from '@/features/estudiantes/hooks/useInscripciones'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

export function CursoEstudiantesPage() {
  const { cursoId } = useParams()
  const id = Number(cursoId)
  const { data, isPending, isError, error } = useInscripciones(id)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando estudiantes…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">
        Lista de consulta de este curso, incluidas las retiradas. La matrícula se gestiona en
        Gestión de estudiantes.
      </Typography>

      {data.filas.length === 0 ? (
        <Typography color="text.secondary">Este curso no tiene inscripciones.</Typography>
      ) : (
        <ListaCompacta>
          {data.filas.map((fila) => (
            <InscripcionFilaItem key={fila.idInscripcion} fila={fila} />
          ))}
        </ListaCompacta>
      )}
    </Stack>
  )
}
