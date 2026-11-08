import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useParams } from 'react-router-dom'
import { ResourceCard } from '@/shared/components/presentacion/ResourceCard'

const reportes = [
  {
    to: 'asistencia-estudiante',
    titulo: 'Asistencia por estudiante',
    detalle: 'Detalle acumulado de asistencia individual.',
  },
  {
    to: 'asistencia-sesion',
    titulo: 'Asistencia por sesión',
    detalle: 'Resumen de asistencia de cada clase y distribución por sexo.',
  },
  {
    to: 'asistencia-semanal',
    titulo: 'Asistencia semanal',
    detalle: 'Promedio de asistencia por semana.',
  },
  {
    to: 'evaluaciones-semestre',
    titulo: 'Evaluaciones del semestre',
    detalle: 'Parciales, puntaje de cada evaluación y cuáles son obligatorias.',
  },
  {
    to: 'calificaciones',
    titulo: 'Calificaciones',
    detalle: 'Matriz de evaluaciones y acumulados.',
  },
  {
    to: 'acumulado-notas',
    titulo: 'Acumulado de notas',
    detalle: 'Suma de notas según acumulado y/o examen de cada parcial.',
  },
  {
    to: 'situacion-academica',
    titulo: 'Situación académica',
    detalle: 'Nota final, pendientes y resultado académico.',
  },
]

export function ReportesPage() {
  const { cursoId } = useParams()

  return (
    <Stack spacing={1.5}>
      <div>
        <Typography variant="h2">Reportes</Typography>
        <Typography color="text.secondary">
          Los totales y resultados vienen de la API. Esta pantalla no recalcula notas ni porcentajes.
        </Typography>
      </div>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        {reportes.map((item) => (
          <ResourceCard
            key={item.to}
            to={`/cursos/${cursoId}/reportes/${item.to}`}
            titulo={item.titulo}
            secundario={item.detalle}
            accion="Ver"
          />
        ))}
      </Box>
    </Stack>
  )
}
