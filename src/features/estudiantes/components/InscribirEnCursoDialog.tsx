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
import { useState } from 'react'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { useInscribirEstudiante } from '@/features/estudiantes/hooks/useInscribirEstudiante'
import { etiquetaCurso } from '@/features/estudiantes/utils/etiquetaCurso'
import { mensajeError } from '@/shared/api/errors'

export function InscribirEnCursoDialog({
  open,
  onClose,
  estudianteId,
  cursosDisponibles,
}: {
  open: boolean
  onClose: () => void
  estudianteId: number
  cursosDisponibles: CursoOfertadoResumen[]
}) {
  const [cursoId, setCursoId] = useState<number | ''>('')
  const inscribir = useInscribirEstudiante()

  function cerrar() {
    inscribir.reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <DialogTitle>Inscribir en curso</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {cursosDisponibles.length === 0 ? (
            <Alert severity="info">
              Este estudiante ya está inscrito en todos los cursos ofertados. Si se retiró de uno,
              edita esa inscripción.
            </Alert>
          ) : (
            <FormControl fullWidth>
              <InputLabel id="curso-ofertado">Curso ofertado</InputLabel>
              <Select
                labelId="curso-ofertado"
                label="Curso ofertado"
                value={cursoId}
                onChange={(evento) => setCursoId(Number(evento.target.value))}
              >
                {cursosDisponibles.map((curso) => (
                  <MenuItem key={curso.idCursoOfertado} value={curso.idCursoOfertado}>
                    {etiquetaCurso(curso)}
                    {curso.docente ? ` · ${curso.docente}` : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          {inscribir.isError ? <Alert severity="error">{mensajeError(inscribir.error)}</Alert> : null}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button type="button" onClick={cerrar}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={cursoId === '' || inscribir.isPending || cursosDisponibles.length === 0}
          onClick={() => {
            if (cursoId === '') {
              return
            }

            inscribir.mutate(
              { cursoId, cuerpo: { idEstudiante: estudianteId } },
              { onSuccess: () => cerrar() },
            )
          }}
        >
          {inscribir.isPending ? 'Inscribiendo…' : 'Inscribir'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
