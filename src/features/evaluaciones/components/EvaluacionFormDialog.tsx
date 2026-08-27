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
import { useEffect, useState } from 'react'
import { Controller, useForm, type FieldErrors } from 'react-hook-form'
import { z } from 'zod'
import { AvisoGuardadoDialog } from '@/features/evaluaciones/components/AvisoGuardadoDialog'
import {
  useActualizarEvaluacion,
  useCrearEvaluacion,
  useEvaluacion,
} from '@/features/evaluaciones/hooks/useEvaluaciones'
import { useParcialesConDetalle } from '@/features/evaluaciones/hooks/useParciales'
import type { EvaluacionEscritura } from '@/features/evaluaciones/types'
import {
  type AvisoGuardado,
  avisoErrorApi,
  avisoValidacionLocal,
} from '@/features/evaluaciones/utils/avisoError'
import { etiquetaTipo, tiposDesdeParciales } from '@/features/evaluaciones/utils/tipos'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

const esquema = z.object({
  idTipoEvaluacion: z.number().min(1, 'Elige un tipo'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  descripcion: z.string(),
  puntajeMaximo: z.coerce.number().gt(0, 'El puntaje debe ser mayor que 0'),
  esObligatoria: z.boolean(),
  orden: z.coerce.number().int().min(1, 'El orden debe ser al menos 1'),
  semana: z.string(),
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

function cuerpoDesdeValores(valores: Valores): EvaluacionEscritura {
  return {
    idTipoEvaluacion: valores.idTipoEvaluacion,
    nombre: valores.nombre.trim(),
    descripcion: valores.descripcion.trim() || null,
    puntajeMaximo: valores.puntajeMaximo,
    esObligatoria: valores.esObligatoria,
    orden: valores.orden,
    semana: enteroONulo(valores.semana),
  }
}

function mensajesValidacionFormulario(errores: FieldErrors<Valores>): string[] {
  const campos: { clave: keyof Valores; etiqueta: string }[] = [
    { clave: 'idTipoEvaluacion', etiqueta: 'Tipo' },
    { clave: 'nombre', etiqueta: 'Nombre' },
    { clave: 'puntajeMaximo', etiqueta: 'Puntaje máximo' },
    { clave: 'orden', etiqueta: 'Orden' },
    { clave: 'semana', etiqueta: 'Semana' },
  ]

  return campos.flatMap((campo) => {
    const mensaje = errores[campo.clave]?.message
    return mensaje ? [`${campo.etiqueta}: ${mensaje}`] : []
  })
}

export function EvaluacionFormDialog({
  open,
  onClose,
  cursoId,
  parcialId,
  idEvaluacion,
  ordenSugerido,
  onGuardado,
}: {
  open: boolean
  onClose: () => void
  cursoId: number
  parcialId: number
  idEvaluacion?: number
  ordenSugerido: number
  onGuardado?: () => void
}) {
  const esEdicion = idEvaluacion !== undefined
  const individual = useEvaluacion(idEvaluacion ?? 0, esEdicion)
  const { detalles } = useParcialesConDetalle(cursoId)
  const crear = useCrearEvaluacion(cursoId, parcialId)
  const editar = useActualizarEvaluacion(cursoId)
  const ocupado = crear.isPending || editar.isPending
  const [aviso, setAviso] = useState<AvisoGuardado | null>(null)

  const tiposBase = tiposDesdeParciales(detalles)
  const tipos =
    individual.data && !tiposBase.some((t) => t.idTipoEvaluacion === individual.data.idTipoEvaluacion)
      ? [
          ...tiposBase,
          {
            idTipoEvaluacion: individual.data.idTipoEvaluacion,
            tipo: individual.data.tipo ?? '',
          },
        ]
      : tiposBase

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: {
      idTipoEvaluacion: tiposBase[0]?.idTipoEvaluacion ?? 0,
      nombre: '',
      descripcion: '',
      puntajeMaximo: 1,
      esObligatoria: false,
      orden: ordenSugerido,
      semana: '',
    },
  })

  useEffect(() => {
    if (!individual.data) {
      return
    }
    reset({
      idTipoEvaluacion: individual.data.idTipoEvaluacion,
      nombre: individual.data.nombre,
      descripcion: individual.data.descripcion ?? '',
      puntajeMaximo: individual.data.puntajeMaximo,
      esObligatoria: individual.data.esObligatoria,
      orden: individual.data.orden,
      semana: individual.data.semana?.toString() ?? '',
    })
  }, [individual.data, reset])

  function cerrar() {
    crear.reset()
    editar.reset()
    setAviso(null)
    onClose()
  }

  function intentarGuardar(cuerpo: EvaluacionEscritura) {
    if (esEdicion && idEvaluacion) {
      editar.mutate(
        { id: idEvaluacion, cuerpo },
        {
          onSuccess: () => {
            setAviso(null)
            onGuardado?.()
            cerrar()
          },
          onError: (error) => {
            setAviso(avisoErrorApi(error))
          },
        },
      )
      return
    }
    crear.mutate(cuerpo, {
      onSuccess: () => {
        setAviso(null)
        onGuardado?.()
        cerrar()
      },
      onError: (error) => {
        setAviso(avisoErrorApi(error))
      },
    })
  }

  const cargandoEdicion = esEdicion && individual.isPending
  const errorEdicion = esEdicion && individual.isError

  return (
    <>
      <Dialog
        open={open}
        onClose={() => {
          if (aviso) {
            return
          }
          cerrar()
        }}
        fullWidth
        maxWidth="sm"
      >
        <form
          onSubmit={handleSubmit(
            (valores) => {
              intentarGuardar(cuerpoDesdeValores(valores))
            },
            (errores) => {
              const mensajes = mensajesValidacionFormulario(errores)
              setAviso(
                avisoValidacionLocal(
                  mensajes.length > 0 ? mensajes : ['Revisa los campos marcados en rojo.'],
                  'Corrige los datos antes de continuar.',
                ),
              )
            },
          )}
        >
          <DialogTitle>{esEdicion ? 'Editar evaluación' : 'Nueva evaluación'}</DialogTitle>
          <DialogContent>
            {cargandoEdicion ? <EstadoCarga etiqueta="Cargando evaluación…" /> : null}
            {errorEdicion ? <ErrorCarga error={individual.error} /> : null}
            {!cargandoEdicion && !errorEdicion ? (
              <Stack spacing={2} sx={{ mt: 1 }}>
                {tipos.length === 0 ? (
                  <Alert severity="info">
                    No hay tipos de evaluación en este curso. No se puede crear una evaluación nueva
                    sin un tipo ya existente.
                  </Alert>
                ) : (
                  <Controller
                    name="idTipoEvaluacion"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth error={Boolean(errors.idTipoEvaluacion)}>
                        <InputLabel id="tipo-eval">Tipo</InputLabel>
                        <Select
                          labelId="tipo-eval"
                          label="Tipo"
                          value={field.value || ''}
                          onChange={(evento) => field.onChange(Number(evento.target.value))}
                        >
                          {tipos.map((item) => (
                            <MenuItem key={item.idTipoEvaluacion} value={item.idTipoEvaluacion}>
                              {etiquetaTipo(item.tipo, item.idTipoEvaluacion)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                )}
                <TextField
                  label="Nombre"
                  fullWidth
                  error={Boolean(errors.nombre)}
                  helperText={errors.nombre?.message}
                  {...register('nombre')}
                />
                <TextField
                  label="Descripción"
                  fullWidth
                  multiline
                  minRows={2}
                  {...register('descripcion')}
                />
                <TextField
                  label="Puntaje máximo"
                  type="number"
                  fullWidth
                  slotProps={{ htmlInput: { step: 'any', min: 0 } }}
                  error={Boolean(errors.puntajeMaximo)}
                  helperText={errors.puntajeMaximo?.message}
                  {...register('puntajeMaximo')}
                />
                <TextField
                  label="Orden"
                  type="number"
                  fullWidth
                  error={Boolean(errors.orden)}
                  helperText={errors.orden?.message}
                  {...register('orden')}
                />
                <TextField
                  label="Semana"
                  type="number"
                  fullWidth
                  error={Boolean(errors.semana)}
                  helperText={errors.semana?.message}
                  {...register('semana')}
                />
                <Controller
                  name="esObligatoria"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                      label="Obligatoria"
                    />
                  )}
                />
              </Stack>
            ) : null}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button type="button" onClick={cerrar}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={ocupado || cargandoEdicion || Boolean(errorEdicion) || tipos.length === 0}
            >
              {ocupado ? 'Guardando…' : 'Guardar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <AvisoGuardadoDialog aviso={aviso} onClose={() => setAviso(null)} />
    </>
  )
}
