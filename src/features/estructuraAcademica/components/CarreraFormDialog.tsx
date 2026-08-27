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
import { useAreas } from '@/features/estructuraAcademica/hooks/useAreas'
import { useGuardarCarrera } from '@/features/estructuraAcademica/hooks/useCarreras'
import type { Carrera } from '@/features/estructuraAcademica/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  idAreaConocimiento: z.number().min(1, 'Elige un área'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  descripcion: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function CarreraFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: Carrera
}) {
  const areas = useAreas()
  const { crear, editar } = useGuardarCarrera()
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
      idAreaConocimiento: inicial?.idAreaConocimiento ?? 0,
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

  const areasDisponibles = (areas.data ?? []).filter((area) => area.activo || area.idAreaConocimiento === inicial?.idAreaConocimiento)

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          const cuerpo = {
            idAreaConocimiento: valores.idAreaConocimiento,
            nombre: valores.nombre.trim(),
            descripcion: valores.descripcion.trim() || null,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idCarrera, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar carrera' : 'Nueva carrera'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Controller
              name="idAreaConocimiento"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={Boolean(errors.idAreaConocimiento)}>
                  <InputLabel id="area-carrera">Área de conocimiento</InputLabel>
                  <Select
                    labelId="area-carrera"
                    label="Área de conocimiento"
                    value={field.value || ''}
                    onChange={(evento) => field.onChange(Number(evento.target.value))}
                  >
                    {areasDisponibles.map((area) => (
                      <MenuItem key={area.idAreaConocimiento} value={area.idAreaConocimiento}>
                        {area.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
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
                  control={
                    <Switch checked={field.value} onChange={(_, v) => field.onChange(v)} />
                  }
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
