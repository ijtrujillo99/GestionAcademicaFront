import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useCrearClase } from '@/features/asistencia/hooks/useCrearClase'
import type { HorarioCurso } from '@/features/cursos/types'
import { fechaCoincideConHorario, formatearHorarios } from '@/features/cursos/utils/horarios'
import { mensajeError } from '@/shared/api/errors'
import { fechaIsoLocal } from '@/shared/utils/fechas'

const esquema = z.object({
  fecha: z.string().min(1, 'Elige una fecha'),
  tema: z.string().max(200, 'Máximo 200 caracteres'),
})

type Valores = z.infer<typeof esquema>

export function NuevaSesionDialog({
  open,
  onClose,
  cursoId,
  horarios,
}: {
  open: boolean
  onClose: () => void
  cursoId: number
  horarios: HorarioCurso[]
}) {
  const navigate = useNavigate()
  const crear = useCrearClase(cursoId)
  const horario = formatearHorarios(horarios)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Valores>({
    resolver: zodResolver(esquema),
    defaultValues: { fecha: fechaIsoLocal(), tema: '' },
  })

  const [fecha, setFecha] = useState(fechaIsoLocal)
  const diaValido = !fecha || fechaCoincideConHorario(fecha, horarios)
  const campoFecha = register('fecha')

  function cerrar() {
    crear.reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <form
        onSubmit={handleSubmit((valores) => {
          if (!fechaCoincideConHorario(valores.fecha, horarios)) {
            return
          }

          crear.mutate(
            {
              fecha: valores.fecha,
              tema: valores.tema.trim() || null,
              descripcion: null,
            },
            {
              onSuccess: (clase) => {
                cerrar()
                void navigate(`/cursos/${cursoId}/clases/${clase.idClase}`)
              },
            },
          )
        })}
      >
        <DialogTitle>Nueva sesión</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Fecha"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.fecha) || Boolean(fecha && !diaValido)}
              helperText={
                errors.fecha?.message ??
                (!diaValido
                  ? 'Este curso no tiene horario ese día. No es posible crear la sesión.'
                  : horario
                    ? `Horario del grupo: ${horario}`
                    : undefined)
              }
              {...campoFecha}
              onChange={(evento) => {
                void campoFecha.onChange(evento)
                setFecha(evento.target.value)
              }}
            />
            <TextField
              label="Tema"
              placeholder="Opcional"
              fullWidth
              error={Boolean(errors.tema)}
              helperText={errors.tema?.message ?? 'Máximo 200 caracteres'}
              {...register('tema')}
            />
            {crear.isError ? <Alert severity="error">{mensajeError(crear.error)}</Alert> : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={cerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={!diaValido || crear.isPending}>
            {crear.isPending ? 'Creando…' : 'Crear y pasar lista'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
