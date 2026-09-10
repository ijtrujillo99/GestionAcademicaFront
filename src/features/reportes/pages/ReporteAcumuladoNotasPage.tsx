import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useState, type ReactNode } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { FiltroAcumuladoNotas } from '@/features/reportes/components/FiltroAcumuladoNotas'
import { useReporteAcumuladoNotas } from '@/features/reportes/hooks/useReportes'
import type { EncabezadoAcumuladoNotas, ReporteAcumuladoNotasFila } from '@/features/reportes/types'
import { exportarAcumuladoNotasExcel } from '@/features/reportes/utils/exportarAcumuladoNotas'
import { exportarAcumuladoNotasPdf } from '@/features/reportes/utils/exportarAcumuladoNotasPdf'
import { etiquetaNota, filtrosAcumuladoDesdeUrl } from '@/features/reportes/utils/presentacion'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

type FilaGrilla = ReporteAcumuladoNotasFila & { idFila: number }

const columnas: GridColDef<FilaGrilla>[] = [
  { field: 'CodigoSingu', headerName: 'Código SINGU', minWidth: 140 },
  { field: 'Nombre', headerName: 'Nombre', minWidth: 240, flex: 1 },
  {
    field: 'Notas',
    headerName: 'Notas',
    minWidth: 110,
    type: 'number',
    align: 'right',
    headerAlign: 'right',
    valueFormatter: (value: number) => etiquetaNota(value),
  },
]

export function ReporteAcumuladoNotasPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const [searchParams] = useSearchParams()
  const filtros = filtrosAcumuladoDesdeUrl(searchParams)
  const { data, isPending, isError, error } = useReporteAcumuladoNotas(idCurso, filtros)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))
  const [exportando, setExportando] = useState(false)
  const hayFilas = (data?.filas.length ?? 0) > 0

  async function exportar(formato: 'excel' | 'pdf') {
    if (!data) {
      return
    }
    setExportando(true)
    try {
      const args = { encabezado: data.encabezado, filas: data.filas, filtros }
      if (formato === 'pdf') {
        await exportarAcumuladoNotasPdf(args)
      } else {
        await exportarAcumuladoNotasExcel(args)
      }
    } finally {
      setExportando(false)
    }
  }

  return (
    <Stack spacing={2}>
      <EncabezadoAcumulado
        encabezado={data?.encabezado}
        acciones={
          <BotonExportarAcumulado
            disabled={!hayFilas || exportando}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
      />
      <FiltroAcumuladoNotas />

      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && data && data.filas.length === 0 ? (
        <Typography color="text.secondary">No hay estudiantes activos en este curso.</Typography>
      ) : null}

      {!isPending && !isError && hayFilas && data ? (
        esMovil ? (
          <ListaCompacta>
            {data.filas.map((fila, indice) => (
              <FilaCompacta
                key={`${fila.CodigoSingu}-${indice}`}
                titulo={fila.Nombre}
                secundario={fila.CodigoSingu}
                destacado={etiquetaNota(fila.Notas)}
              />
            ))}
          </ListaCompacta>
        ) : (
          <DataGrid
            rows={data.filas.map((fila, indice): FilaGrilla => ({ ...fila, idFila: indice }))}
            columns={columnas}
            getRowId={(fila) => fila.idFila}
            autoHeight
            disableRowSelectionOnClick
            hideFooterSelectedRowCount
          />
        )
      ) : null}
    </Stack>
  )
}

function EncabezadoAcumulado({
  encabezado,
  acciones,
}: {
  encabezado?: EncabezadoAcumuladoNotas
  acciones: ReactNode
}) {
  const estudiantes = encabezado?.CantEstudiantes
  const subtitulo = [encabezado?.Carrera, encabezado?.Grupo, encabezado?.Docente].filter(Boolean).join(' · ')

  return (
    <Stack
      direction="row"
      spacing={1.5}
      useFlexGap
      sx={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}
    >
      <div>
        <Typography variant="h2">{encabezado?.Curso ?? 'Acumulado de notas'}</Typography>
        {subtitulo ? (
          <Typography color="text.secondary">{subtitulo}</Typography>
        ) : (
          <Typography color="text.secondary">
            Elige qué incluir de cada parcial. La suma la calcula la API.
          </Typography>
        )}
        {encabezado?.AreaConocimiento ? (
          <Tooltip title={encabezado.AreaConocimiento}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.25, maxWidth: 520, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {encabezado.AreaConocimiento}
            </Typography>
          </Tooltip>
        ) : null}
      </div>
      <Stack spacing={1} sx={{ alignItems: { xs: 'stretch', sm: 'flex-end' } }}>
        {estudiantes != null ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: { sm: 'right' } }}>
            {estudiantes} {estudiantes === 1 ? 'estudiante' : 'estudiantes'}
          </Typography>
        ) : null}
        {acciones}
      </Stack>
    </Stack>
  )
}

function BotonExportarAcumulado({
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
