import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAsignaturas } from '@/features/estructuraAcademica/hooks/useAsignaturas'
import { useGuardarAsignaturaDelPlan } from '@/features/estructuraAcademica/hooks/usePlanDetalle'
import type { PlanDetalle } from '@/features/estructuraAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  idAsignatura: z.number().min(1, 'Elige una asignatura ya creada'),
  semestrePlan: z.coerce.number().int().min(1, 'Semestre no válido').max(20, 'Semestre no válido'),
  creditos: z.coerce.number().int().min(0, 'Los créditos no pueden ser negativos'),
  horasTeoria: z.string(),
  horasPractica: z.string(),
  orden: z.string(),
  esElectiva: z.boolean(),
})

type Valores = z.infer<typeof esquema>

function enteroONulo(valor: string): number | null {
  const recortado = valor.trim()
  if (!recortado) {
    return null
  }
  const n = Number(recortado)
  return Number.isFinite(n) ? n : null
}

export function PlanDetalleFormDialog({
  open,
  onClose,
  idPlan,
  inicial,
}: {
  open: boolean
  onClose: () => void
  idPlan: number
  inicial?: PlanDetalle
}) {
  const asignaturas = useAsignaturas()
  const { crear, editar } = useGuardarAsignaturaDelPlan(idPlan)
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
      idAsignatura: inicial?.idAsignatura ?? 0,
      semestrePlan: inicial?.semestrePlan ?? 1,
      creditos: inicial?.creditos ?? 0,
      horasTeoria: inicial?.horasTeoria?.toString() ?? '',
      horasPractica: inicial?.horasPractica?.toString() ?? '',
      orden: inicial?.orden?.toString() ?? '',
      esElectiva: inicial?.esElectiva ?? false,
    },
  })

  function cerrar() {
    crear.reset()
    editar.reset()
    onClose()
  }

  const opciones = (asignaturas.data ?? []).filter(
    (item) => item.activo || item.idAsignatura === inicial?.idAsignatura,
  )

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          const cuerpo = {
            idAsignatura: valores.idAsignatura,
            semestrePlan: valores.semestrePlan,
            creditos: valores.creditos,
            horasTeoria: enteroONulo(valores.horasTeoria),
            horasPractica: enteroONulo(valores.horasPractica),
            orden: enteroONulo(valores.orden),
            esElectiva: valores.esElectiva,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idPlanDetalle, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar asignatura del plan' : 'Agregar asignatura al plan'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Controller
              name="idAsignatura"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={Boolean(errors.idAsignatura)}>
                  <InputLabel id="asig-plan">Asignatura</InputLabel>
                  <Select
                    labelId="asig-plan"
                    label="Asignatura"
                    value={field.value || ''}
                    onChange={(evento) => field.onChange(Number(evento.target.value))}
                  >
                    {opciones.map((item) => (
                      <MenuItem key={item.idAsignatura} value={item.idAsignatura}>
                        {[item.codigo, item.nombre].filter(Boolean).join(' · ')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <TextField
              label="Semestre del plan"
              type="number"
              fullWidth
              error={Boolean(errors.semestrePlan)}
              helperText={errors.semestrePlan?.message}
              {...register('semestrePlan', { valueAsNumber: true })}
            />
            <TextField
              label="Créditos"
              type="number"
              fullWidth
              error={Boolean(errors.creditos)}
              helperText={errors.creditos?.message}
              {...register('creditos', { valueAsNumber: true })}
            />
            <TextField label="Horas teoría" type="number" fullWidth {...register('horasTeoria')} />
            <TextField label="Horas práctica" type="number" fullWidth {...register('horasPractica')} />
            <TextField label="Orden" type="number" fullWidth {...register('orden')} />
            <Controller
              name="esElectiva"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                  label="Electiva"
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
