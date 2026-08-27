import FormControl from '@mui/material/FormControl'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import type { AsistenciaFila, EstadoAsistencia } from '@/features/asistencia/types'
import { colorEstadoAsistencia } from '@/features/asistencia/utils/colorEstado'
import { TablaCompacta } from '@/shared/components/presentacion/TablaCompacta'

function filaModificada(original: number | null, elegido: number | null): boolean {
  if (elegido == null || elegido === original) {
    return false
  }
  return true
}

export function AsistenciaTabla({
  filas,
  estados,
  borrador,
  onSeleccionar,
}: {
  filas: AsistenciaFila[]
  estados: EstadoAsistencia[]
  borrador: Record<number, number | null>
  onSeleccionar: (idInscripcion: number, idEstado: number | null) => void
}) {
  return (
    <TablaCompacta>
      <TableHead>
        <TableRow>
          <TableCell>Estudiante</TableCell>
          <TableCell>Carnet</TableCell>
          <TableCell width={180}>Estado</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {filas.map((fila) => {
          const elegido = borrador[fila.idInscripcion] ?? null
          const modificada = filaModificada(fila.idEstadoAsistencia, elegido)
          const estadoActual = estados.find((estado) => estado.idEstadoAsistencia === elegido)
          const color = estadoActual ? colorEstadoAsistencia(estadoActual.nombre) : undefined

          return (
            <TableRow
              key={fila.idInscripcion}
              hover
              sx={{
                bgcolor: modificada ? 'secondary.light' : undefined,
                borderLeft: 3,
                borderLeftColor: modificada ? 'primary.main' : 'transparent',
              }}
            >
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {fila.nombre}
                </Typography>
                {!fila.esOficial || fila.estadoInscripcion !== 'Activa' ? (
                  <Typography variant="caption" color="text.secondary">
                    {[
                      fila.esOficial ? null : 'No oficial',
                      fila.estadoInscripcion === 'Activa' ? null : fila.estadoInscripcion,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                ) : null}
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {fila.carnet}
                </Typography>
              </TableCell>
              <TableCell>
                <FormControl size="small" fullWidth>
                  <Select
                    value={elegido === null ? '' : String(elegido)}
                    onChange={(evento) => {
                      const valor = evento.target.value
                      onSeleccionar(fila.idInscripcion, valor === '' ? null : Number(valor))
                    }}
                    displayEmpty
                    color={color === 'info' ? 'primary' : color}
                    aria-label={`Estado de ${fila.nombre}`}
                    sx={{
                      fontWeight: 600,
                      ...(color
                        ? {
                            color: `${color}.main`,
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: `${color}.main`,
                            },
                          }
                        : null),
                    }}
                  >
                    <MenuItem value="" disabled={fila.idEstadoAsistencia !== null}>
                      Sin registro
                    </MenuItem>
                    {estados.map((estado) => (
                      <MenuItem key={estado.idEstadoAsistencia} value={String(estado.idEstadoAsistencia)}>
                        {estado.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </TablaCompacta>
  )
}
