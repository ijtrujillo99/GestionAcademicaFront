import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { FiltroFechaReporte } from '@/features/reportes/components/FiltroFechaReporte'
import { useReporteAsistenciaSemanal } from '@/features/reportes/hooks/useReportes'
import type { ReporteAsistenciaSemanal } from '@/features/reportes/types'
import { exportarAsistenciaSemanalExcel } from '@/features/reportes/utils/exportarAsistenciaSemanal'
import { exportarAsistenciaSemanalPdf } from '@/features/reportes/utils/exportarAsistenciaSemanalPdf'
import { etiquetaPorcentaje, filtrosDesdeUrl } from '@/features/reportes/utils/presentacion'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

const columnas: GridColDef<ReporteAsistenciaSemanal>[] = [
  { field: 'Semana', headerName: 'Semana', minWidth: 90, type: 'number' },
  { field: 'SesionesSegunHorario', headerName: 'Sesiones según horario', minWidth: 170, type: 'number' },
  { field: 'SesionesRealizadas', headerName: 'Sesiones realizadas', minWidth: 160, type: 'number' },
  { field: 'FechasCorrespondientes', headerName: 'Fechas', minWidth: 220, flex: 1 },
  { field: 'PromedioAsistenciaFisica', headerName: 'Promedio física', minWidth: 140, type: 'number' },
  {
    field: 'AsistenciaPorcentual',
    headerName: '% asistencia',
    minWidth: 120,
    valueFormatter: (value: number) => etiquetaPorcentaje(value),
  },
]

export function ReporteAsistenciaSemanalPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const [searchParams] = useSearchParams()
  const filtros = filtrosDesdeUrl(searchParams)
  const { data, isPending, isError, error } = useReporteAsistenciaSemanal(idCurso, filtros)
  const { curso } = useCurso(idCurso)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))
  const [exportando, setExportando] = useState(false)
  const hayFilas = (data?.length ?? 0) > 0

  async function exportar(formato: 'excel' | 'pdf') {
    if (!data || !hayFilas) {
      return
    }
    setExportando(true)
    try {
      const args = { filas: data, curso, filtros }
      if (formato === 'pdf') {
        await exportarAsistenciaSemanalPdf(args)
      } else {
        await exportarAsistenciaSemanalExcel(args)
      }
    } finally {
      setExportando(false)
    }
  }

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Asistencia semanal"
        descripcion="Promedio de asistencia por semana."
        acciones={
          <BotonExportarSemanal
            disabled={!hayFilas || exportando}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
        extra={<FiltroFechaReporte />}
      />
      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && (data?.length ?? 0) === 0 ? (
        <Typography color="text.secondary">
          No hay datos de asistencia para el período seleccionado.
        </Typography>
      ) : null}
      {!isPending && !isError && data && data.length > 0 ? (
        esMovil ? (
          <ListaCompacta>
            {data.map((fila) => (
              <FilaCompacta
                key={fila.Semana}
                titulo={`Semana ${fila.Semana}`}
                destacado={etiquetaPorcentaje(fila.AsistenciaPorcentual)}
                secundario={`Sesiones ${fila.SesionesRealizadas} / ${fila.SesionesSegunHorario}`}
                meta={`${fila.FechasCorrespondientes} · Promedio física ${fila.PromedioAsistenciaFisica}`}
              />
            ))}
          </ListaCompacta>
        ) : (
          <DataGrid
            rows={data}
            columns={columnas}
            getRowId={(fila) => fila.Semana}
            autoHeight
            disableRowSelectionOnClick
            hideFooterSelectedRowCount
          />
        )
      ) : null}
    </Stack>
  )
}

function BotonExportarSemanal({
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
