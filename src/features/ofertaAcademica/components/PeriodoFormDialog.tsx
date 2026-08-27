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
import { useGuardarPeriodo } from '@/features/ofertaAcademica/hooks/usePeriodos'
import type { PeriodoAcademico } from '@/features/ofertaAcademica/types'
import { fechaSoloDia } from '@/features/ofertaAcademica/utils/etiquetas'
import { mensajeError } from '@/shared/api/errors'

const esquema = z
  .object({
    anio: z.coerce.number().int().min(1900, 'Año no válido').max(2100, 'Año no válido'),
    semestre: z.coerce.number().int().min(1, 'Semestre no válido').max(3, 'Semestre no válido'),
    fechaInicio: z.string().min(1, 'La fecha de inicio es obligatoria'),
    fechaFin: z.string().min(1, 'La fecha de fin es obligatoria'),
    activo: z.boolean(),
  })
  .refine((valores) => valores.fechaFin >= valores.fechaInicio, {
    message: 'La fecha de fin debe ser posterior o igual al inicio',
    path: ['fechaFin'],
  })

type Valores = z.infer<typeof esquema>

export function PeriodoFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: PeriodoAcademico
}) {
  const { crear, editar } = useGuardarPeriodo()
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
      anio: inicial?.anio ?? new Date().getFullYear(),
      semestre: inicial?.semestre ?? 1,
      fechaInicio: inicial ? fechaSoloDia(inicial.fechaInicio) : '',
      fechaFin: inicial ? fechaSoloDia(inicial.fechaFin) : '',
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
            anio: valores.anio,
            semestre: valores.semestre,
            fechaInicio: valores.fechaInicio,
            fechaFin: valores.fechaFin,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idPeriodo, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar período' : 'Nuevo período'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Año"
              type="number"
              fullWidth
              error={Boolean(errors.anio)}
              helperText={errors.anio?.message}
              {...register('anio')}
            />
            <TextField
              label="Semestre"
              type="number"
              fullWidth
              error={Boolean(errors.semestre)}
              helperText={errors.semestre?.message}
              {...register('semestre')}
            />
            <TextField
              label="Fecha de inicio"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.fechaInicio)}
              helperText={errors.fechaInicio?.message}
              {...register('fechaInicio')}
            />
            <TextField
              label="Fecha de fin"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.fechaFin)}
              helperText={errors.fechaFin?.message}
              {...register('fechaFin')}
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
