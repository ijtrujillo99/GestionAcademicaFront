import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { alpha, useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { useParcialesConDetalle } from '@/features/evaluaciones/hooks/useParciales'
import type { EvaluacionDetalle } from '@/features/evaluaciones/types'
import { formatearPuntaje } from '@/features/evaluaciones/utils/notas'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { exportarEvaluacionesSemestreExcel } from '@/features/reportes/utils/exportarEvaluacionesSemestre'
import { exportarEvaluacionesSemestrePdf } from '@/features/reportes/utils/exportarEvaluacionesSemestrePdf'
import {
  armarParcialesDelSemestre,
  contarObligatorias,
  textoCantidadEvaluaciones,
  textoCantidadObligatorias,
  textoNumeroSemana,
  textoPuntosParcial,
  textoSemana,
  textoTipoEvaluacion,
  totalesSemestre,
  type ParcialDelSemestre,
} from '@/features/reportes/utils/evaluacionesSemestre'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function ReporteEvaluacionesSemestrePage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const { curso } = useCurso(idCurso)
  const { parciales, detalles, isPending, isError, error } = useParcialesConDetalle(idCurso)
  const [exportando, setExportando] = useState(false)
  const secciones = armarParcialesDelSemestre(parciales, detalles)
  const totales = totalesSemestre(secciones)
  const hayParciales = secciones.length > 0

  async function exportar(formato: 'excel' | 'pdf') {
    setExportando(true)
    try {
      const args = { curso, parciales: secciones }
      if (formato === 'pdf') {
        await exportarEvaluacionesSemestrePdf(args)
      } else {
        await exportarEvaluacionesSemestreExcel(args)
      }
    } finally {
      setExportando(false)
    }
  }

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Evaluaciones del semestre"
        descripcion="Cada parcial con sus evaluaciones, el puntaje de cada una y cuáles son obligatorias."
        acciones={
          <BotonExportar
            disabled={!hayParciales || isPending || isError || exportando}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
      />

      {isPending ? <EstadoCarga etiqueta="Cargando evaluaciones del semestre…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}

      {!isPending && !isError && !hayParciales ? (
        <Typography color="text.secondary">Este curso no tiene parciales.</Typography>
      ) : null}

      {!isPending && !isError && hayParciales ? (
        <>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            <Metrica etiqueta="Evaluaciones" valor={String(totales.evaluaciones)} />
            <Metrica etiqueta="Obligatorias" valor={String(totales.obligatorias)} />
            <Metrica
              etiqueta="Puntos del semestre"
              valor={textoPuntosParcial(totales.sumaPuntajes, totales.puntajeMaximo)}
            />
          </Box>
          {secciones.map((parcial) => (
            <SeccionParcial key={parcial.idParcial} parcial={parcial} />
          ))}
        </>
      ) : null}
    </Stack>
  )
}

function Metrica({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Paper variant="outlined" sx={{ px: 2, py: 1.5 }}>
      <Typography variant="body2" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography sx={{ fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.3 }}>{valor}</Typography>
    </Paper>
  )
}

function SeccionParcial({ parcial }: { parcial: ParcialDelSemestre }) {
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))
  const obligatorias = contarObligatorias(parcial.evaluaciones)

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          px: 2,
          py: 1.5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { sm: 'center' },
          gap: 0.5,
        }}
      >
        <div>
          <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.3 }}>{parcial.nombre}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.92 }}>
            {textoCantidadEvaluaciones(parcial.evaluaciones.length)} · {textoCantidadObligatorias(obligatorias)}
          </Typography>
        </div>
        <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>
          {textoPuntosParcial(parcial.sumaPuntajes, parcial.puntajeMaximo)}
        </Typography>
      </Box>

      {parcial.evaluaciones.length === 0 ? (
        <Typography color="text.secondary" sx={{ px: 2, py: 2 }}>
          Este parcial aún no tiene evaluaciones.
        </Typography>
      ) : esMovil ? (
        <ListaEvaluaciones evaluaciones={parcial.evaluaciones} />
      ) : (
        <TablaEvaluaciones evaluaciones={parcial.evaluaciones} nombreParcial={parcial.nombre} />
      )}
    </Paper>
  )
}

function TablaEvaluaciones({
  evaluaciones,
  nombreParcial,
}: {
  evaluaciones: EvaluacionDetalle[]
  nombreParcial: string
}) {
  return (
    <Table size="small" aria-label={`Evaluaciones de ${nombreParcial}`} sx={{ '& .MuiTableCell-root': { py: 1.1, px: 1.5 } }}>
      <TableHead>
        <TableRow sx={{ bgcolor: 'secondary.light' }}>
          <TableCell>Evaluación</TableCell>
          <TableCell>Tipo</TableCell>
          <TableCell>Semana</TableCell>
          <TableCell align="right">Puntos</TableCell>
          <TableCell>Obligatoria</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {evaluaciones.map((item) => (
          <TableRow
            key={item.idEvaluacion}
            sx={
              item.esObligatoria
                ? { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) }
                : undefined
            }
          >
            <TableCell sx={{ fontWeight: 650 }}>{item.nombre}</TableCell>
            <TableCell>{textoTipoEvaluacion(item)}</TableCell>
            <TableCell>{textoNumeroSemana(item.semana)}</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
              {formatearPuntaje(item.puntajeMaximo)}
            </TableCell>
            <TableCell>
              <MarcaObligatoria esObligatoria={item.esObligatoria} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ListaEvaluaciones({ evaluaciones }: { evaluaciones: EvaluacionDetalle[] }) {
  return (
    <Stack>
      {evaluaciones.map((item) => (
        <Box
          key={item.idEvaluacion}
          sx={{
            px: 2,
            py: 1.25,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: item.esObligatoria ? (theme) => alpha(theme.palette.primary.main, 0.08) : undefined,
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Typography sx={{ fontWeight: 650, lineHeight: 1.3 }}>{item.nombre}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0, fontWeight: 700 }}>
              {formatearPuntaje(item.puntajeMaximo)} puntos
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {textoTipoEvaluacion(item)} · {textoSemana(item.semana)}
          </Typography>
          {item.esObligatoria ? (
            <Box sx={{ mt: 0.75 }}>
              <MarcaObligatoria esObligatoria />
            </Box>
          ) : null}
        </Box>
      ))}
    </Stack>
  )
}

function MarcaObligatoria({ esObligatoria }: { esObligatoria: boolean }) {
  if (!esObligatoria) {
    return (
      <Typography variant="body2" color="text.secondary">
        No
      </Typography>
    )
  }

  return <Chip size="small" label="Obligatoria" color="info" sx={{ height: 22, fontSize: '0.75rem' }} />
}

function BotonExportar({
  disabled,
  exportando,
  onExportar,
}: {
  disabled: boolean
  exportando: boolean
  onExportar: (formato: 'excel' | 'pdf') => void
}) {
  const [ancla, setAncla] = useState<HTMLElement | null>(null)

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<FileDownloadOutlinedIcon />}
        endIcon={<ArrowDropDownIcon />}
        disabled={disabled}
        onClick={(evento) => setAncla(evento.currentTarget)}
      >
        {exportando ? 'Exportando…' : 'Exportar'}
      </Button>
      <Menu anchorEl={ancla} open={ancla !== null} onClose={() => setAncla(null)}>
        <MenuItem
          onClick={() => {
            setAncla(null)
            onExportar('excel')
          }}
        >
          Excel
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAncla(null)
            onExportar('pdf')
          }}
        >
          PDF
        </MenuItem>
      </Menu>
    </>
  )
}
