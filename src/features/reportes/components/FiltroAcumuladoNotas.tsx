import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { FiltroAcumuladoNotas as InclusionAcumulado } from '@/features/reportes/types'
import { FILTRO_ACUMULADO_NOTAS_INICIAL } from '@/features/reportes/types'
import {
  filtrosAcumuladoDesdeUrl,
  hayInclusionAcumulado,
  searchParamsAcumulado,
} from '@/features/reportes/utils/presentacion'

const presets: { etiqueta: string; filtros: InclusionAcumulado }[] = [
  { etiqueta: 'Solo P1', filtros: FILTRO_ACUMULADO_NOTAS_INICIAL },
  {
    etiqueta: 'P1 completo',
    filtros: {
      incluirAcumuladoParcialI: true,
      incluirExamenParcialI: true,
      incluirAcumuladoParcialII: false,
      incluirExamenParcialII: false,
    },
  },
  {
    etiqueta: 'Ambos acumulados',
    filtros: {
      incluirAcumuladoParcialI: true,
      incluirExamenParcialI: false,
      incluirAcumuladoParcialII: true,
      incluirExamenParcialII: false,
    },
  },
  {
    etiqueta: 'Curso completo',
    filtros: {
      incluirAcumuladoParcialI: true,
      incluirExamenParcialI: true,
      incluirAcumuladoParcialII: true,
      incluirExamenParcialII: true,
    },
  },
]

function mismoFiltro(a: InclusionAcumulado, b: InclusionAcumulado): boolean {
  return (
    a.incluirAcumuladoParcialI === b.incluirAcumuladoParcialI &&
    a.incluirExamenParcialI === b.incluirExamenParcialI &&
    a.incluirAcumuladoParcialII === b.incluirAcumuladoParcialII &&
    a.incluirExamenParcialII === b.incluirExamenParcialII
  )
}

function CheckInclusion({
  etiqueta,
  checked,
  onChange,
}: {
  etiqueta: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <FormControlLabel
      control={<Checkbox checked={checked} onChange={(_, siguiente) => onChange(siguiente)} />}
      label={etiqueta}
    />
  )
}

export function FiltroAcumuladoNotas() {
  const [searchParams, setSearchParams] = useSearchParams()
  const aplicado = filtrosAcumuladoDesdeUrl(searchParams)
  const [borrador, setBorrador] = useState(aplicado)
  const sePuedeAplicar = hayInclusionAcumulado(borrador)
  const sinCambios = mismoFiltro(borrador, aplicado)

  function aplicar(filtros: InclusionAcumulado) {
    setBorrador(filtros)
    if (!hayInclusionAcumulado(filtros)) {
      return
    }
    setSearchParams(searchParamsAcumulado(filtros))
  }

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography variant="subtitle1">Qué incluir</Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {presets.map((preset) => (
            <Chip
              key={preset.etiqueta}
              label={preset.etiqueta}
              clickable
              color={mismoFiltro(borrador, preset.filtros) ? 'primary' : 'default'}
              variant={mismoFiltro(borrador, preset.filtros) ? 'filled' : 'outlined'}
              onClick={() => aplicar(preset.filtros)}
            />
          ))}
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 4 }} useFlexGap>
          <Stack>
            <Typography variant="body2" sx={{ fontWeight: 650 }}>
              Parcial I
            </Typography>
            <CheckInclusion
              etiqueta="Acumulado (antes del examen)"
              checked={borrador.incluirAcumuladoParcialI}
              onChange={(checked) =>
                setBorrador((actual) => ({ ...actual, incluirAcumuladoParcialI: checked }))
              }
            />
            <CheckInclusion
              etiqueta="Examen"
              checked={borrador.incluirExamenParcialI}
              onChange={(checked) =>
                setBorrador((actual) => ({ ...actual, incluirExamenParcialI: checked }))
              }
            />
          </Stack>
          <Stack>
            <Typography variant="body2" sx={{ fontWeight: 650 }}>
              Parcial II
            </Typography>
            <CheckInclusion
              etiqueta="Acumulado (antes del examen)"
              checked={borrador.incluirAcumuladoParcialII}
              onChange={(checked) =>
                setBorrador((actual) => ({ ...actual, incluirAcumuladoParcialII: checked }))
              }
            />
            <CheckInclusion
              etiqueta="Examen"
              checked={borrador.incluirExamenParcialII}
              onChange={(checked) =>
                setBorrador((actual) => ({ ...actual, incluirExamenParcialII: checked }))
              }
            />
          </Stack>
        </Stack>
        {!sePuedeAplicar ? (
          <Typography variant="body2" color="error">
            Elige al menos un acumulado o un examen.
          </Typography>
        ) : null}
        <Button
          variant="contained"
          disabled={!sePuedeAplicar || sinCambios}
          onClick={() => aplicar(borrador)}
        >
          Aplicar
        </Button>
      </Stack>
    </Paper>
  )
}
