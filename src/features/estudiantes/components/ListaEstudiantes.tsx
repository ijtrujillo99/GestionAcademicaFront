import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { Link } from 'react-router-dom'
import { EstadoActivoChip } from '@/features/academico/components/EstadoActivoChip'
import type { Estudiante } from '@/features/estudiantes/types'
import { TablaCompacta } from '@/shared/components/presentacion/TablaCompacta'

const sxAccionEstudiante = {
  minHeight: 32,
  minWidth: 64,
  px: 1,
  py: 0,
  fontSize: '0.8125rem',
  fontWeight: 600,
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '100%',
    minWidth: 44,
    height: 44,
  },
} as const

function AccionesEstudiante({
  id,
  onEditar,
}: {
  id: number
  onEditar: (id: number) => void
}) {
  return (
    <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', mr: { xs: -1, sm: 0 } }}>
      <Button size="small" component={Link} to={`/estudiantes/${id}`} sx={sxAccionEstudiante}>
        Inscribir
      </Button>
      <Button size="small" onClick={() => onEditar(id)} sx={sxAccionEstudiante}>
        Editar
      </Button>
    </Stack>
  )
}

function EstudianteCardMovil({
  estudiante,
  onEditar,
}: {
  estudiante: Estudiante
  onEditar: (id: number) => void
}) {
  return (
    <Paper variant="outlined">
      <Box sx={{ px: 1.5, py: 1 }}>
        <Typography
          sx={{
            fontSize: '0.875rem',
            fontWeight: 600,
            lineHeight: 1.3,
          }}
        >
          {estudiante.nombre}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {[estudiante.carnet, estudiante.codigoPersona].filter(Boolean).join(' · ')}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mt: 0.5,
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 32,
          }}
        >
          <EstadoActivoChip activo={estudiante.activo} />
          <AccionesEstudiante id={estudiante.idEstudiante} onEditar={onEditar} />
        </Stack>
      </Box>
    </Paper>
  )
}

export function ListaEstudiantes({
  items,
  onEditar,
}: {
  items: Estudiante[]
  onEditar: (id: number) => void
}) {
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })

  if (esMovil) {
    return (
      <Stack spacing={1.25}>
        {items.map((estudiante) => (
          <EstudianteCardMovil
            key={estudiante.idEstudiante}
            estudiante={estudiante}
            onEditar={onEditar}
          />
        ))}
      </Stack>
    )
  }

  return (
    <TablaCompacta>
      <TableHead>
        <TableRow>
          <TableCell>Carnet</TableCell>
          <TableCell>Código</TableCell>
          <TableCell>Nombre</TableCell>
          <TableCell>Estado</TableCell>
          <TableCell align="right">Acciones</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((estudiante) => (
          <TableRow key={estudiante.idEstudiante} hover>
            <TableCell>
              <Typography variant="body2" color="text.secondary">
                {estudiante.carnet}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">
                {estudiante.codigoPersona ?? ''}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {estudiante.nombre}
              </Typography>
            </TableCell>
            <TableCell>
              <EstadoActivoChip activo={estudiante.activo} />
            </TableCell>
            <TableCell align="right">
              <AccionesEstudiante id={estudiante.idEstudiante} onEditar={onEditar} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </TablaCompacta>
  )
}
