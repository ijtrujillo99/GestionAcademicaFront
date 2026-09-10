import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormLabel from '@mui/material/FormLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useCrearEstudiante } from '@/features/estudiantes/hooks/useCrearEstudiante'
import { useEditarEstudiante } from '@/features/estudiantes/hooks/useEditarEstudiante'
import { useEstudiante } from '@/features/estudiantes/hooks/useEstudiante'
import type { Estudiante } from '@/features/estudiantes/types'
import { mensajeError } from '@/shared/api/errors'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

const esquema = z.object({
  carnet: z.string().trim().min(1, 'El carnet es obligatorio').max(30, 'Máximo 30 caracteres'),
  codigoPersona: z.string().trim().max(8, 'Máximo 8 caracteres'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(150, 'Máximo 150 caracteres'),
  sexo: z.enum(['F', 'M']),
  correo: z.string().max(150, 'Máximo 150 caracteres'),
  telefono: z.string().max(30, 'Máximo 30 caracteres'),
  fechaNacimiento: z.string(),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

const vacios: Valores = {
  carnet: '',
  codigoPersona: '',
  nombre: '',
  sexo: 'F',
  correo: '',
  telefono: '',
  fechaNacimiento: '',
  activo: true,
}

function valoresDesdeEstudiante(estudiante: Estudiante): Valores {
  return {
    carnet: estudiante.carnet,
    codigoPersona: estudiante.codigoPersona ?? '',
    nombre: estudiante.nombre,
    sexo: estudiante.sexo === 'M' ? 'M' : 'F',
    correo: estudiante.correo ?? '',
    telefono: estudiante.telefono ?? '',
    fechaNacimiento: estudiante.fechaNacimiento?.slice(0, 10) ?? '',
    activo: estudiante.activo,
  }
}

function cuerpoDesdeValores(valores: Valores) {
  return {
    carnet: valores.carnet.trim(),
    codigoPersona: valores.codigoPersona.trim() || null,
    nombre: valores.nombre.trim(),
    sexo: valores.sexo,
    correo: valores.correo.trim() || null,
    telefono: valores.telefono.trim() || null,
    fechaNacimiento: valores.fechaNacimiento.trim() || null,
    activo: valores.activo,
  }
}

export function EstudianteFormDialog({
  open,
  onClose,
  estudianteId,
  onCreado,
}: {
  open: boolean
  onClose: () => void
  estudianteId?: number
  onCreado?: (creado: Estudiante) => void
}) {
  const detalle = useEstudiante(estudianteId ?? 0)
  const crear = useCrearEstudiante()
  const editar = useEditarEstudiante()
  const esEdicion = estudianteId !== undefined
  const ocupado = crear.isPending || editar.isPending
  const error = crear.error ?? editar.error
  const cargandoEdicion = esEdicion && detalle.isPending
  const errorEdicion = esEdicion && detalle.isError

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: vacios,
  })

  useEffect(() => {
    if (!esEdicion) {
      reset(vacios)
      return
    }

    if (detalle.data) {
      reset(valoresDesdeEstudiante(detalle.data))
    }
  }, [detalle.data, esEdicion, reset])

  function cerrar() {
    crear.reset()
    editar.reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          if (cargandoEdicion || errorEdicion) {
            return
          }

          const cuerpo = cuerpoDesdeValores(valores)

          if (esEdicion && estudianteId) {
            editar.mutate(
              { id: estudianteId, cuerpo },
              { onSuccess: () => cerrar() },
            )
            return
          }

          crear.mutate(cuerpo, {
            onSuccess: (creado) => {
              cerrar()
              onCreado?.(creado)
            },
          })
        })}
      >
        <DialogTitle>{esEdicion ? 'Editar estudiante' : 'Nuevo estudiante'}</DialogTitle>
        <DialogContent>
          {cargandoEdicion ? <EstadoCarga etiqueta="Cargando estudiante…" /> : null}
          {errorEdicion ? <ErrorCarga error={detalle.error} /> : null}
          {!cargandoEdicion && !errorEdicion ? (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Carnet"
                fullWidth
                error={Boolean(errors.carnet)}
                helperText={errors.carnet?.message}
                {...register('carnet')}
              />
              <TextField
                label="Código de persona"
                fullWidth
                error={Boolean(errors.codigoPersona)}
                helperText={errors.codigoPersona?.message ?? 'Opcional. Máximo 8 caracteres.'}
                slotProps={{ htmlInput: { maxLength: 8 } }}
                {...register('codigoPersona')}
              />
              <TextField
                label="Nombre"
                fullWidth
                error={Boolean(errors.nombre)}
                helperText={errors.nombre?.message}
                {...register('nombre')}
              />
              <Controller
                name="sexo"
                control={control}
                render={({ field }) => (
                  <FormControl>
                    <FormLabel>Sexo</FormLabel>
                    <RadioGroup row {...field}>
                      <FormControlLabel value="F" control={<Radio />} label="F" />
                      <FormControlLabel value="M" control={<Radio />} label="M" />
                    </RadioGroup>
                  </FormControl>
                )}
              />
              <TextField
                label="Correo"
                fullWidth
                error={Boolean(errors.correo)}
                helperText={errors.correo?.message}
                {...register('correo')}
              />
              <TextField
                label="Teléfono"
                fullWidth
                error={Boolean(errors.telefono)}
                helperText={errors.telefono?.message}
                {...register('telefono')}
              />
              <TextField
                label="Fecha de nacimiento"
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                {...register('fechaNacimiento')}
              />
              <Controller
                name="activo"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={(_, siguiente) => field.onChange(siguiente)}
                      />
                    }
                    label="Activo"
                  />
                )}
              />
              {error ? <Alert severity="error">{mensajeError(error)}</Alert> : null}
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={cerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={ocupado || cargandoEdicion || Boolean(errorEdicion)}>
            {ocupado ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
