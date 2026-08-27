import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useEditarClase } from '@/features/asistencia/hooks/useEditarClase'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  tema: z.string().max(200, 'Máximo 200 caracteres'),
})

type Valores = z.infer<typeof esquema>

export function EditarTemaDialog({
  open,
  onClose,
  cursoId,
  claseId,
  tema,
}: {
  open: boolean
  onClose: () => void
  cursoId: number
  claseId: number
  tema: string | null
}) {
  const editar = useEditarClase(cursoId)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: { tema: tema ?? '' },
  })

  function cerrar() {
    editar.reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          editar.mutate(
            { claseId, tema: valores.tema.trim() || null },
            { onSuccess: () => cerrar() },
          )
        })}
      >
        <DialogTitle>Editar tema</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Tema"
              placeholder="Sin tema"
              fullWidth
              autoFocus
              error={Boolean(errors.tema)}
              helperText={errors.tema?.message ?? 'La fecha de la sesión no cambia'}
              {...register('tema')}
            />
            {editar.isError ? <Alert severity="error">{mensajeError(editar.error)}</Alert> : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={cerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={editar.isPending}>
            {editar.isPending ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
