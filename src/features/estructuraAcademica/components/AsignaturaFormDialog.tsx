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
import { useGuardarAsignatura } from '@/features/estructuraAcademica/hooks/useAsignaturas'
import type { Asignatura } from '@/features/estructuraAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  codigo: z.string(),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  descripcion: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function AsignaturaFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: Asignatura
}) {
  const { crear, editar } = useGuardarAsignatura()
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
      codigo: inicial?.codigo ?? '',
      nombre: inicial?.nombre ?? '',
      descripcion: inicial?.descripcion ?? '',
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
            codigo: valores.codigo.trim() || null,
            nombre: valores.nombre.trim(),
            descripcion: valores.descripcion.trim() || null,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idAsignatura, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar asignatura' : 'Nueva asignatura'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Código" fullWidth {...register('codigo')} />
            <TextField
              label="Nombre"
              fullWidth
              error={Boolean(errors.nombre)}
              helperText={errors.nombre?.message}
              {...register('nombre')}
            />
            <TextField label="Descripción" fullWidth multiline minRows={2} {...register('descripcion')} />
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
