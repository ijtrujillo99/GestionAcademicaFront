import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useGuardarDocente } from '@/features/ofertaAcademica/hooks/useDocentes'
import type { Docente } from '@/features/ofertaAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  correo: z.string(),
  telefono: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function DocenteFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: Docente
}) {
  const { crear, editar } = useGuardarDocente()
  const ocupado = crear.isPending || editar.isPending
  const error = crear.error ?? editar.error
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: {
      nombre: inicial?.nombre ?? '',
      correo: inicial?.correo ?? '',
      telefono: inicial?.telefono ?? '',
      activo: inicial?.activo ?? true,
    },
  })

  function cerrar() {
    crear.reset()
    editar.reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          const cuerpo = {
            nombre: valores.nombre.trim(),
            correo: valores.correo.trim() || null,
            telefono: valores.telefono.trim() || null,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idDocente, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar docente' : 'Nuevo docente'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Nombre"
              fullWidth
              error={Boolean(errors.nombre)}
              helperText={errors.nombre?.message}
              {...register('nombre')}
            />
            <TextField label="Correo" type="email" fullWidth {...register('correo')} />
            <TextField label="Teléfono" fullWidth {...register('telefono')} />
            <Controller
              name="activo"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                  label="Activo"
                />
              )}
            />
            {error ? <Alert severity="error">{mensajeError(error)}</Alert> : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={cerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={ocupado}>
            {ocupado ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
