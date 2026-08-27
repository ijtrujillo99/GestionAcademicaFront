import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { AvisoGuardado } from '@/features/evaluaciones/utils/avisoError'

export function AvisoGuardadoDialog({
  aviso,
  onClose,
}: {
  aviso: AvisoGuardado | null
  onClose: () => void
}) {
  const abierto = aviso !== null
  const Icono = aviso?.severidad === 'error' ? ErrorOutlinedIcon : WarningAmberIcon
  const color = aviso?.severidad === 'error' ? 'error.main' : 'warning.main'

  return (
    <Dialog
      open={abierto}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            bgcolor: aviso?.severidad === 'warning' ? 'warning.light' : 'background.paper',
          },
        },
      }}
      sx={{ zIndex: (tema) => tema.zIndex.modal + 2 }}
    >
      {aviso ? (
        <>
          <DialogTitle>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Icono sx={{ color }} />
              <span>{aviso.titulo}</span>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {aviso.mensajes.length === 1 ? (
              <Typography>{aviso.mensajes[0]}</Typography>
            ) : (
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {aviso.mensajes.map((mensaje) => (
                  <Typography key={mensaje} component="li" sx={{ mb: 0.75 }}>
                    {mensaje}
                  </Typography>
                ))}
              </Box>
            )}
            {aviso.pie ? (
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                {aviso.pie}
              </Typography>
            ) : null}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="contained" type="button" onClick={onClose}>
              Aceptar
            </Button>
          </DialogActions>
        </>
      ) : null}
    </Dialog>
  )
}
