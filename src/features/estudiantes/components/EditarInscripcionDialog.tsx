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
import { useEditarInscripcion } from '@/features/estudiantes/hooks/useEditarInscripcion'
import type { EstadoInscripcion, InscripcionFila } from '@/features/estudiantes/types'
import { mensajeError } from '@/shared/api/errors'

const esquema = z.object({
  idEstadoInscripcion: z.number(),
  esOficial: z.boolean(),
  observacion: z.string(),
})

type Valores = z.infer<typeof esquema>

export function EditarInscripcionDialog({
  open,
  onClose,
  cursoId,
  fila,
  estados,
  etiquetaCurso,
}: {
  open: boolean
  onClose: () => void
  cursoId: number
  fila: InscripcionFila
  estados: EstadoInscripcion[]
  etiquetaCurso?: string
}) {
  const editar = useEditarInscripcion(cursoId)
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: {
      idEstadoInscripcion: fila.idEstadoInscripcion,
      esOficial: fila.esOficial,
      observacion: fila.observacion ?? '',
    },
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
            {
              idInscripcion: fila.idInscripcion,
              cuerpo: {
                idEstadoInscripcion: valores.idEstadoInscripcion,
                esOficial: valores.esOficial,
                observacion: valores.observacion.trim() || null,
              },
            },
            { onSuccess: () => cerrar() },
          )
        })}
      >
        <DialogTitle>Editar inscripción</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Estudiante" value={`${fila.nombre} · ${fila.carnet}`} fullWidth disabled />
            {etiquetaCurso ? (
              <TextField label="Curso" value={etiquetaCurso} fullWidth disabled />
            ) : null}
            <Controller
              name="idEstadoInscripcion"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel id="estado-inscripcion">Estado</InputLabel>
                  <Select
                    labelId="estado-inscripcion"
                    label="Estado"
                    {...field}
                  >
                    {estados.map((estado) => (
                      <MenuItem key={estado.idEstadoInscripcion} value={estado.idEstadoInscripcion}>
                        {estado.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="esOficial"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(_, siguiente) => field.onChange(siguiente)}
                    />
                  }
                  label="Oficial"
                />
              )}
            />
            <TextField
              label="Observación"
              placeholder="Opcional"
              fullWidth
              multiline
              minRows={2}
              error={Boolean(errors.observacion)}
              helperText={errors.observacion?.message}
              {...register('observacion')}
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
