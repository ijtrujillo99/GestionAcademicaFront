import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { InscripcionFila } from '@/features/estudiantes/types'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'

const chipDenso = { height: 22, fontSize: '0.75rem' }

export function InscripcionFilaItem({
  fila,
  onEditar,
}: {
  fila: InscripcionFila
  onEditar?: () => void
}) {
  const retirada = fila.estado === 'Retirada'

  return (
    <Box
      sx={{
        px: 2,
        py: 1.25,
        pr: onEditar ? 1 : 2,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0 },
        display: 'flex',
        gap: 1,
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        flexDirection: { xs: 'column', sm: 'row' },
        opacity: retirada ? 0.72 : 1,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="subtitle1">{fila.nombre}</Typography>
        <Typography variant="body2" color="text.secondary">
          {fila.carnet}
        </Typography>
      </Box>
      <Stack
        direction="row"
        spacing={0.75}
        sx={{
          alignItems: 'center',
          flexShrink: 0,
          alignSelf: { xs: 'stretch', sm: 'center' },
          justifyContent: { xs: 'space-between', sm: 'flex-end' },
        }}
      >
        <Chip size="small" color={colorEstadoInscripcion(fila.estado)} label={fila.estado} sx={chipDenso} />
        <Chip
          size="small"
          variant="outlined"
          label={fila.esOficial ? 'Oficial' : 'No oficial'}
          sx={chipDenso}
        />
        {onEditar ? (
          <IconButton edge="end" aria-label="Editar inscripción" onClick={onEditar} size="small">
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        ) : null}
      </Stack>
    </Box>
  )
}
