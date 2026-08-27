import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useGuardarHorario } from '@/features/ofertaAcademica/hooks/useHorarios'
import type { Horario } from '@/features/ofertaAcademica/types'
import { mensajeError } from '@/shared/api/errors'
import { horaCorta, horaConSegundos, minutosDesdeHora, nombreDiaLargo } from '@/shared/utils/fechas'

const esquema = z
  .object({
    diaSemana: z.number().int().min(1).max(7),
    horaInicio: z.string().min(1, 'La hora de inicio es obligatoria'),
    horaFin: z.string().min(1, 'La hora de fin es obligatoria'),
  })
  .refine((valores) => minutosDesdeHora(valores.horaFin) > minutosDesdeHora(valores.horaInicio), {
    message: 'La hora de fin debe ser posterior al inicio',
    path: ['horaFin'],
  })

type Valores = z.infer<typeof esquema>

export function HorarioFormDialog({
  open,
  onClose,
  idCurso,
  inicial,
}: {
  open: boolean
  onClose: () => void
  idCurso: number
  inicial?: Horario
}) {
  const { crear, editar } = useGuardarHorario(idCurso)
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
      diaSemana: inicial?.diaSemana ?? 1,
      horaInicio: inicial ? horaCorta(inicial.horaInicio) : '',
      horaFin: inicial ? horaCorta(inicial.horaFin) : '',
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
            diaSemana: valores.diaSemana,
            horaInicio: horaConSegundos(valores.horaInicio),
            horaFin: horaConSegundos(valores.horaFin),
          }
          if (inicial) {
            editar.mutate({ id: inicial.idHorario, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar horario' : 'Nuevo horario'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Controller
              name="diaSemana"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel id="horario-dia">Día</InputLabel>
                  <Select
                    labelId="horario-dia"
                    label="Día"
                    value={field.value}
                    onChange={(evento) => field.onChange(Number(evento.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((dia) => (
                      <MenuItem key={dia} value={dia}>
                        {nombreDiaLargo(dia)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <TextField
              label="Hora de inicio"
              type="time"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.horaInicio)}
              helperText={errors.horaInicio?.message}
              {...register('horaInicio')}
            />
            <TextField
              label="Hora de fin"
              type="time"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.horaFin)}
              helperText={errors.horaFin?.message}
              {...register('horaFin')}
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
