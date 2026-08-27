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
import { useGuardarAula } from '@/features/ofertaAcademica/hooks/useAulas'
import type { Aula } from '@/features/ofertaAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  codigoAula: z.string().trim().min(1, 'El código es obligatorio'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  capacidad: z.coerce.number().int().min(1, 'La capacidad debe ser al menos 1'),
  ubicacion: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function AulaFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: Aula
}) {
  const { crear, editar } = useGuardarAula()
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
      codigoAula: inicial?.codigoAula ?? '',
      nombre: inicial?.nombre ?? '',
      capacidad: inicial?.capacidad ?? 1,
      ubicacion: inicial?.ubicacion ?? '',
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
            codigoAula: valores.codigoAula.trim(),
            nombre: valores.nombre.trim(),
            capacidad: valores.capacidad,
            ubicacion: valores.ubicacion.trim() || null,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idAula, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar aula' : 'Nueva aula'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Código"
              fullWidth
              error={Boolean(errors.codigoAula)}
              helperText={errors.codigoAula?.message}
              {...register('codigoAula')}
            />
            <TextField
              label="Nombre"
              fullWidth
              error={Boolean(errors.nombre)}
              helperText={errors.nombre?.message}
              {...register('nombre')}
            />
            <TextField
              label="Capacidad"
              type="number"
              fullWidth
              error={Boolean(errors.capacidad)}
              helperText={errors.capacidad?.message}
              {...register('capacidad')}
            />
            <TextField label="Ubicación" fullWidth {...register('ubicacion')} />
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
