import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EditarTemaDialog } from '@/features/asistencia/components/EditarTemaDialog'
import { NuevaSesionDialog } from '@/features/asistencia/components/NuevaSesionDialog'
import { useClases } from '@/features/asistencia/hooks/useClases'
import type { ClaseResumen } from '@/features/asistencia/types'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'
import { esHoy, etiquetaTema, fechaCorta } from '@/shared/utils/fechas'

const chipDenso = { height: 22, fontSize: '0.75rem' }

export function ClasesPage() {
  const { cursoId } = useParams()
  const id = Number(cursoId)
  const { data, isPending, isError, error } = useClases(id)
  const { curso } = useCurso(id)
  const [nuevaAbierta, setNuevaAbierta] = useState(false)
  const [editando, setEditando] = useState<ClaseResumen | null>(null)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando clases…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">
        Elige la sesión para pasar lista. Ausente no es lo mismo que sin registro.
      </Typography>

      <Button
        variant="contained"
        startIcon={<AddOutlinedIcon />}
        onClick={() => setNuevaAbierta(true)}
      >
        Nueva sesión
      </Button>

      {data.length === 0 ? (
        <Typography color="text.secondary">
          Aún no hay sesiones. Crea una con la fecha y el tema.
        </Typography>
      ) : (
        <ListaCompacta>
          {data.map((clase) => (
            <Box
              key={clase.idClase}
              sx={{
                display: 'flex',
                alignItems: 'center',
                borderBottom: 1,
                borderColor: 'divider',
                '&:last-child': { borderBottom: 0 },
              }}
            >
              <Box
                component={Link}
                to={`/cursos/${id}/clases/${clase.idClase}`}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  px: 2,
                  py: 1.25,
                  display: 'flex',
                  gap: 1,
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  flexDirection: { xs: 'column', sm: 'row' },
                  textDecoration: 'none',
                  color: 'inherit',
                  '&:hover': { bgcolor: 'action.hover' },
                  '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle1">{fechaCorta(clase.fecha)}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {etiquetaTema(clase.tema)}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexShrink: 0 }}>
                  {esHoy(clase.fecha) ? (
                    <Chip size="small" color="primary" label="Hoy" sx={chipDenso} />
                  ) : null}
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`${clase.asistenciasRegistradas} registros`}
                    sx={chipDenso}
                  />
                </Stack>
              </Box>
              <IconButton
                aria-label="Editar tema"
                onClick={() => setEditando(clase)}
                size="small"
                sx={{ mr: 1 }}
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}
        </ListaCompacta>
      )}

      {nuevaAbierta ? (
        <NuevaSesionDialog
          open
          onClose={() => setNuevaAbierta(false)}
          cursoId={id}
          horarios={curso?.horarios ?? []}
        />
      ) : null}

      {editando ? (
        <EditarTemaDialog
          open
          onClose={() => setEditando(null)}
          cursoId={id}
          claseId={editando.idClase}
          tema={editando.tema}
        />
      ) : null}
    </Stack>
  )
}
