import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { FiltroAcumuladoNotas as InclusionAcumulado } from '@/features/reportes/types'
import { filtrosAcumuladoDesdeUrl, hayInclusionAcumulado } from '@/features/reportes/utils/presentacion'

const opciones: { clave: keyof InclusionAcumulado; etiqueta: string; detalle: string }[] = [
  {
    clave: 'incluirAcumuladoParcialI',
    etiqueta: 'Acumulado Parcial I',
    detalle: 'Sin exámenes',
  },
  {
    clave: 'incluirExamenParcialI',
    etiqueta: 'Examen Parcial I',
    detalle: 'Solo el examen',
  },
  {
    clave: 'incluirAcumuladoParcialII',
    etiqueta: 'Acumulado Parcial II',
    detalle: 'Sin exámenes. Incluye Tarea de Curso',
  },
  {
    clave: 'incluirExamenParcialII',
    etiqueta: 'Examen Parcial II',
    detalle: 'Solo el examen',
  },
]

export function FiltroAcumuladoNotas() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [borrador, setBorrador] = useState(() => filtrosAcumuladoDesdeUrl(searchParams))
  const sePuedeAplicar = hayInclusionAcumulado(borrador)

  return (
    <Stack spacing={1.5}>
      <FormGroup
        sx={{
          display: 'grid',
          gap: 0.5,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        {opciones.map((opcion) => (
          <FormControlLabel
            key={opcion.clave}
            control={
              <Checkbox
                checked={borrador[opcion.clave]}
                onChange={(_, checked) =>
                  setBorrador((actual) => ({ ...actual, [opcion.clave]: checked }))
                }
              />
            }
            label={
              <span>
                {opcion.etiqueta}
                <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {opcion.detalle}
                </Typography>
              </span>
            }
          />
        ))}
      </FormGroup>
      {!sePuedeAplicar ? (
        <Typography variant="caption" color="error">
          Elija al menos una inclusión. Si las cuatro van en no, la API no genera el reporte.
        </Typography>
      ) : null}
      <Button
        variant="contained"
        disabled={!sePuedeAplicar}
        onClick={() => {
          const siguiente = new URLSearchParams()
          for (const [clave, valor] of Object.entries(borrador)) {
            siguiente.set(clave, String(valor))
          }
          setSearchParams(siguiente)
        }}
      >
        Aplicar
      </Button>
    </Stack>
  )
}
