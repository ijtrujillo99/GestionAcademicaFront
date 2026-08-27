import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useParams, useSearchParams } from 'react-router-dom'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { FiltroFechaReporte } from '@/features/reportes/components/FiltroFechaReporte'
import { useReporteAsistenciaSemanal } from '@/features/reportes/hooks/useReportes'
import type { ReporteAsistenciaSemanal } from '@/features/reportes/types'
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
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Asistencia semanal"
        descripcion="Promedio de asistencia por semana."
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
