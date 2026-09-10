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
import { useReporteAsistenciaSesion } from '@/features/reportes/hooks/useReportes'
import type { ReporteAsistenciaSesionFila, ReporteAsistenciaSexoFila } from '@/features/reportes/types'
import { exportarAsistenciaSesionExcel } from '@/features/reportes/utils/exportarAsistenciaSesion'
import { exportarAsistenciaSesionPdf } from '@/features/reportes/utils/exportarAsistenciaSesionPdf'
import { etiquetaPorcentaje, filtrosDesdeUrl } from '@/features/reportes/utils/presentacion'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'
import { fechaCorta } from '@/shared/utils/fechas'

const columnasSesion: GridColDef<ReporteAsistenciaSesionFila>[] = [
  {
    field: 'Fecha',
    headerName: 'Fecha',
    minWidth: 160,
    flex: 1,
    valueFormatter: (value: string) => fechaCorta(value),
  },
  { field: 'EstudiantesConsiderados', headerName: 'Estudiantes considerados', minWidth: 170, type: 'number' },
  { field: 'TotalAsistencia', headerName: 'Presentes', minWidth: 110, type: 'number' },
  { field: 'Ausentes', headerName: 'Ausentes', minWidth: 100, type: 'number' },
  { field: 'Tardanzas', headerName: 'Tardanzas', minWidth: 100, type: 'number' },
  { field: 'Justificados', headerName: 'Justificados', minWidth: 110, type: 'number' },
  { field: 'SinRegistro', headerName: 'Sin registro', minWidth: 110, type: 'number' },
  {
    field: 'AsistenciaPorcentual',
    headerName: '% asistencia',
    minWidth: 120,
    valueFormatter: (value: number) => etiquetaPorcentaje(value),
  },
]

const columnasSexo: GridColDef<ReporteAsistenciaSexoFila>[] = [
  {
    field: 'Fecha',
    headerName: 'Fecha',
    minWidth: 160,
    flex: 1,
    valueFormatter: (value: string) => fechaCorta(value),
  },
  { field: 'MCantidad', headerName: 'M cantidad', minWidth: 110, type: 'number' },
  {
    field: 'MPorcentaje',
    headerName: 'M %',
    minWidth: 90,
    valueFormatter: (value: number) => etiquetaPorcentaje(value),
  },
  { field: 'FCantidad', headerName: 'F cantidad', minWidth: 110, type: 'number' },
  {
    field: 'FPorcentaje',
    headerName: 'F %',
    minWidth: 90,
    valueFormatter: (value: number) => etiquetaPorcentaje(value),
  },
]

export function ReporteAsistenciaSesionPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const [searchParams] = useSearchParams()
  const filtros = filtrosDesdeUrl(searchParams)
  const { data, isPending, isError, error } = useReporteAsistenciaSesion(idCurso, filtros)
  const { curso } = useCurso(idCurso)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))
  const [exportando, setExportando] = useState(false)
  const hayFilas = (data?.sesiones.length ?? 0) > 0 || (data?.porSexo.length ?? 0) > 0

  async function exportar(formato: 'excel' | 'pdf') {
    if (!data || !hayFilas) {
      return
    }
    setExportando(true)
    try {
      const args = {
        sesiones: data.sesiones,
        porSexo: data.porSexo,
        curso,
        filtros,
      }
      if (formato === 'pdf') {
        await exportarAsistenciaSesionPdf(args)
      } else {
        await exportarAsistenciaSesionExcel(args)
      }
    } finally {
      setExportando(false)
    }
  }

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Asistencia por sesión"
        descripcion="Resumen de asistencia de cada clase y distribución por sexo."
        acciones={
          <BotonExportarReporte
            disabled={!hayFilas || exportando}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
        extra={<FiltroFechaReporte />}
      />
      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && data ? (
        <>
          <Typography variant="h2">Resumen por sesión</Typography>
          {data.sesiones.length === 0 ? (
            <Typography color="text.secondary">
              No hay datos de asistencia para el período seleccionado.
            </Typography>
          ) : esMovil ? (
            <ListaCompacta>
              {data.sesiones.map((fila) => (
                <FilaCompacta
                  key={fila.IdClase}
                  titulo={fechaCorta(fila.Fecha)}
                  destacado={etiquetaPorcentaje(fila.AsistenciaPorcentual)}
                  secundario={`Considerados ${fila.EstudiantesConsiderados} · Presentes ${fila.TotalAsistencia}`}
                  meta={`A ${fila.Ausentes} · T ${fila.Tardanzas} · J ${fila.Justificados} · Sin registro ${fila.SinRegistro}`}
                />
              ))}
            </ListaCompacta>
          ) : (
            <DataGrid
              rows={data.sesiones}
              columns={columnasSesion}
              getRowId={(fila) => fila.IdClase}
              autoHeight
              disableRowSelectionOnClick
              hideFooterSelectedRowCount
            />
          )}

          <Typography variant="h2">Por sexo</Typography>
          {data.porSexo.length === 0 ? (
            <Typography color="text.secondary">No hay distribución por sexo para este período.</Typography>
          ) : esMovil ? (
            <ListaCompacta>
              {data.porSexo.map((fila) => (
                <FilaCompacta
                  key={`sexo-${fila.IdClase}`}
                  titulo={fechaCorta(fila.Fecha)}
                  secundario={`M ${fila.MCantidad} (${etiquetaPorcentaje(fila.MPorcentaje)}) · F ${fila.FCantidad} (${etiquetaPorcentaje(fila.FPorcentaje)})`}
                />
              ))}
            </ListaCompacta>
          ) : (
            <DataGrid
              rows={data.porSexo}
              columns={columnasSexo}
              getRowId={(fila) => fila.IdClase}
              autoHeight
              disableRowSelectionOnClick
              hideFooterSelectedRowCount
            />
          )}
        </>
      ) : null}
    </Stack>
  )
}

function BotonExportarReporte({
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
