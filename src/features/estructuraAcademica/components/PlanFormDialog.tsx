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
import { useGuardarPlan } from '@/features/estructuraAcademica/hooks/usePlanes'
import type { PlanEstudio } from '@/features/estructuraAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  anioInicio: z.coerce.number().int().min(1900, 'Año no válido').max(2100, 'Año no válido'),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function PlanFormDialog({
  open,
  onClose,
  idCarrera,
  inicial,
}: {
  open: boolean
  onClose: () => void
  idCarrera: number
  inicial?: PlanEstudio
}) {
  const { crear, editar } = useGuardarPlan(idCarrera)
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
      anioInicio: inicial?.anioInicio ?? new Date().getFullYear(),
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
            anioInicio: valores.anioInicio,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idPlanEstudio, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar plan' : 'Nuevo plan de estudio'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Nombre"
              fullWidth
              error={Boolean(errors.nombre)}
              helperText={errors.nombre?.message}
              {...register('nombre')}
            />
            <TextField
              label="Año de inicio"
              type="number"
              fullWidth
              error={Boolean(errors.anioInicio)}
              helperText={errors.anioInicio?.message}
              {...register('anioInicio', { valueAsNumber: true })}
            />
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
