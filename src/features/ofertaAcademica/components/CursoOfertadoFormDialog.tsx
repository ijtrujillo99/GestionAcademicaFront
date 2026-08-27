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
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAsignaturas } from '@/features/estructuraAcademica/hooks/useAsignaturas'
import { useAulas } from '@/features/ofertaAcademica/hooks/useAulas'
import {
  useCursoOfertadoDetalle,
  useGuardarCursoOfertado,
} from '@/features/ofertaAcademica/hooks/useCursosOfertados'
import { useDocentes } from '@/features/ofertaAcademica/hooks/useDocentes'
import { useGrupos } from '@/features/ofertaAcademica/hooks/useGrupos'
import { etiquetaGrupo } from '@/features/ofertaAcademica/utils/etiquetas'
import { mensajeError } from '@/shared/api/errors'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

const esquema = z.object({
  idAsignatura: z.number().min(1, 'Elige una asignatura'),
  idGrupo: z.number().min(1, 'Elige un grupo'),
  idDocente: z.number().min(1, 'Elige un docente'),
  idAula: z.number().min(1, 'Elige un aula'),
  cupoMaximo: z.coerce.number().int().min(1, 'El cupo debe ser al menos 1'),
  activo: z.boolean(),
})

type Valores = z.infer<typeof esquema>

const vacios: Valores = {
  idAsignatura: 0,
  idGrupo: 0,
  idDocente: 0,
  idAula: 0,
  cupoMaximo: 1,
  activo: true,
}

export function CursoOfertadoFormDialog({
  open,
  onClose,
  id,
}: {
  open: boolean
  onClose: () => void
  id?: number
}) {
  const detalle = useCursoOfertadoDetalle(id ?? 0, Boolean(id))
  const asignaturas = useAsignaturas()
  const grupos = useGrupos()
  const docentes = useDocentes()
  const aulas = useAulas()
  const { crear, editar } = useGuardarCursoOfertado()
  const ocupado = crear.isPending || editar.isPending
  const error = crear.error ?? editar.error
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
    if (!id) {
      reset(vacios)
      return
    }
    if (detalle.data) {
      reset({
        idAsignatura: detalle.data.idAsignatura,
        idGrupo: detalle.data.idGrupo,
        idDocente: detalle.data.idDocente,
        idAula: detalle.data.idAula,
        cupoMaximo: detalle.data.cupoMaximo,
        activo: detalle.data.activo,
      })
    }
  }, [detalle.data, id, reset])

  function cerrar() {
    crear.reset()
    editar.reset()
    onClose()
  }

  const cargandoEdicion = Boolean(id) && detalle.isPending
  const errorEdicion = Boolean(id) && detalle.isError

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          const cuerpo = {
            idAsignatura: valores.idAsignatura,
            idGrupo: valores.idGrupo,
            idDocente: valores.idDocente,
            idAula: valores.idAula,
            cupoMaximo: valores.cupoMaximo,
            activo: valores.activo,
          }
          if (id) {
            editar.mutate({ id, cuerpo }, { onSuccess: cerrar })
            return
          }
          crear.mutate(cuerpo, { onSuccess: cerrar })
        })}
      >
        <DialogTitle>{id ? 'Editar curso ofertado' : 'Nuevo curso ofertado'}</DialogTitle>
        <DialogContent>
          {cargandoEdicion ? <EstadoCarga etiqueta="Cargando curso…" /> : null}
          {errorEdicion ? <ErrorCarga error={detalle.error} /> : null}
          {!cargandoEdicion && !errorEdicion ? (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Controller
                name="idAsignatura"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.idAsignatura)}>
                    <InputLabel id="curso-asig">Asignatura</InputLabel>
                    <Select
                      labelId="curso-asig"
                      label="Asignatura"
                      value={field.value || ''}
                      onChange={(evento) => field.onChange(Number(evento.target.value))}
                    >
                      {(asignaturas.data ?? [])
                        .filter((item) => item.activo || item.idAsignatura === field.value)
                        .map((item) => (
                          <MenuItem key={item.idAsignatura} value={item.idAsignatura}>
                            {[item.codigo, item.nombre].filter(Boolean).join(' · ')}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="idGrupo"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.idGrupo)}>
                    <InputLabel id="curso-grupo">Grupo</InputLabel>
                    <Select
                      labelId="curso-grupo"
                      label="Grupo"
                      value={field.value || ''}
                      onChange={(evento) => field.onChange(Number(evento.target.value))}
                    >
                      {(grupos.data ?? [])
                        .filter((item) => item.activo || item.idGrupo === field.value)
                        .map((item) => (
                          <MenuItem key={item.idGrupo} value={item.idGrupo}>
                            {etiquetaGrupo(item)}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="idDocente"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.idDocente)}>
                    <InputLabel id="curso-doc">Docente</InputLabel>
                    <Select
                      labelId="curso-doc"
                      label="Docente"
                      value={field.value || ''}
                      onChange={(evento) => field.onChange(Number(evento.target.value))}
                    >
                      {(docentes.data ?? [])
                        .filter((item) => item.activo || item.idDocente === field.value)
                        .map((item) => (
                          <MenuItem key={item.idDocente} value={item.idDocente}>
                            {item.nombre}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="idAula"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.idAula)}>
                    <InputLabel id="curso-aula">Aula</InputLabel>
                    <Select
                      labelId="curso-aula"
                      label="Aula"
                      value={field.value || ''}
                      onChange={(evento) => field.onChange(Number(evento.target.value))}
                    >
                      {(aulas.data ?? [])
                        .filter((item) => item.activo || item.idAula === field.value)
                        .map((item) => (
                          <MenuItem key={item.idAula} value={item.idAula}>
                            {item.codigoAula} · {item.nombre}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                )}
              />
              <TextField
                label="Cupo máximo"
                type="number"
                fullWidth
                error={Boolean(errors.cupoMaximo)}
                helperText={errors.cupoMaximo?.message}
                {...register('cupoMaximo')}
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
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={cerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={ocupado || cargandoEdicion || errorEdicion}>
            {ocupado ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
