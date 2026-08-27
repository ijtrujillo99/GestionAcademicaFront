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
import { useCarreras } from '@/features/estructuraAcademica/hooks/useCarreras'
import { useGuardarGrupo } from '@/features/ofertaAcademica/hooks/useGrupos'
import { usePeriodos } from '@/features/ofertaAcademica/hooks/usePeriodos'
import type { Grupo } from '@/features/ofertaAcademica/types'
import { etiquetaPeriodo } from '@/features/ofertaAcademica/utils/etiquetas'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  idPeriodo: z.number().min(1, 'Elige un período'),
  idCarrera: z.number().min(1, 'Elige una carrera'),
  codigoGrupo: z.string().trim().min(1, 'El código es obligatorio'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  descripcion: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

export function GrupoFormDialog({
  open,
  onClose,
  inicial,
}: {
  open: boolean
  onClose: () => void
  inicial?: Grupo
}) {
  const periodos = usePeriodos()
  const carreras = useCarreras()
  const { crear, editar } = useGuardarGrupo()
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
      idPeriodo: inicial?.idPeriodo ?? 0,
      idCarrera: inicial?.idCarrera ?? 0,
      codigoGrupo: inicial?.codigoGrupo ?? '',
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

  const periodosDisponibles = (periodos.data ?? []).filter(
    (item) => item.activo || item.idPeriodo === inicial?.idPeriodo,
  )
  const carrerasDisponibles = (carreras.data ?? []).filter(
    (item) => item.activo || item.idCarrera === inicial?.idCarrera,
  )

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          const cuerpo = {
            idPeriodo: valores.idPeriodo,
            idCarrera: valores.idCarrera,
            codigoGrupo: valores.codigoGrupo.trim(),
            nombre: valores.nombre.trim(),
            descripcion: valores.descripcion.trim() || null,
            activo: valores.activo,
          }
          if (inicial) {
            editar.mutate({ id: inicial.idGrupo, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{inicial ? 'Editar grupo' : 'Nuevo grupo'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Controller
              name="idPeriodo"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={Boolean(errors.idPeriodo)}>
                  <InputLabel id="grupo-periodo">Período</InputLabel>
                  <Select
                    labelId="grupo-periodo"
                    label="Período"
                    value={field.value || ''}
                    onChange={(evento) => field.onChange(Number(evento.target.value))}
                  >
                    {periodosDisponibles.map((item) => (
                      <MenuItem key={item.idPeriodo} value={item.idPeriodo}>
                        {etiquetaPeriodo(item.anio, item.semestre)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="idCarrera"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={Boolean(errors.idCarrera)}>
                  <InputLabel id="grupo-carrera">Carrera</InputLabel>
                  <Select
                    labelId="grupo-carrera"
                    label="Carrera"
                    value={field.value || ''}
                    onChange={(evento) => field.onChange(Number(evento.target.value))}
                  >
                    {carrerasDisponibles.map((item) => (
                      <MenuItem key={item.idCarrera} value={item.idCarrera}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <TextField
              label="Código de grupo"
              fullWidth
              error={Boolean(errors.codigoGrupo)}
              helperText={errors.codigoGrupo?.message}
              {...register('codigoGrupo')}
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
