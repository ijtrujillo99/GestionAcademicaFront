import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export function FiltroFechaReporte() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [fechaDesde, setFechaDesde] = useState(searchParams.get('fechaDesde') ?? '')
  const [fechaHasta, setFechaHasta] = useState(searchParams.get('fechaHasta') ?? '')

  return (
    <Stack spacing={1.5}>
      <TextField
        label="Fecha desde"
        type="date"
        value={fechaDesde}
        onChange={(evento) => setFechaDesde(evento.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
      />
      <TextField
        label="Fecha hasta"
        type="date"
        value={fechaHasta}
        onChange={(evento) => setFechaHasta(evento.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
      />
      <Button
        variant="contained"
        onClick={() => {
          const siguiente = new URLSearchParams()
          if (fechaDesde) {
            siguiente.set('fechaDesde', fechaDesde)
          }
          if (fechaHasta) {
            siguiente.set('fechaHasta', fechaHasta)
          }
          setSearchParams(siguiente)
        }}
      >
        Aplicar
      </Button>
    </Stack>
  )
}
