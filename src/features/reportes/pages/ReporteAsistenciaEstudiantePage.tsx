import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useParams, useSearchParams } from 'react-router-dom'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { FiltroFechaReporte } from '@/features/reportes/components/FiltroFechaReporte'
import { useReporteAsistenciaEstudiante } from '@/features/reportes/hooks/useReportes'
import type { ReporteAsistenciaEstudiante } from '@/features/reportes/types'
import { etiquetaPorcentaje, filtrosDesdeUrl } from '@/features/reportes/utils/presentacion'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

const columnas: GridColDef<ReporteAsistenciaEstudiante>[] = [
  { field: 'Carnet', headerName: 'Carnet', minWidth: 120, flex: 0.7 },
  { field: 'Nombre', headerName: 'Nombre', minWidth: 180, flex: 1.2 },
  {
    field: 'EstadoInscripcion',
    headerName: 'Estado',
    minWidth: 110,
    renderCell: (params) => (
      <Chip size="small" color={colorEstadoInscripcion(params.value)} label={params.value} />
    ),
  },
  { field: 'SesionesEsperadas', headerName: 'Sesiones esperadas', minWidth: 140, type: 'number' },
  { field: 'RegistrosAsistencia', headerName: 'Registros', minWidth: 110, type: 'number' },
  { field: 'Presentes', headerName: 'Presentes', minWidth: 100, type: 'number' },
  { field: 'Ausentes', headerName: 'Ausentes', minWidth: 100, type: 'number' },
  { field: 'Tardanzas', headerName: 'Tardanzas', minWidth: 100, type: 'number' },
  { field: 'Justificados', headerName: 'Justificados', minWidth: 110, type: 'number' },
  { field: 'SesionesSinRegistro', headerName: 'Sin registro', minWidth: 110, type: 'number' },
  {
    field: 'PorcentajeAsistencia',
    headerName: '% asistencia',
    minWidth: 120,
    valueFormatter: (value: number) => etiquetaPorcentaje(value),
  },
]

export function ReporteAsistenciaEstudiantePage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const [searchParams] = useSearchParams()
  const filtros = filtrosDesdeUrl(searchParams)
  const { data, isPending, isError, error } = useReporteAsistenciaEstudiante(idCurso, filtros)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Asistencia por estudiante"
        descripcion="Detalle acumulado de asistencia individual."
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
                key={fila.IdEstudiante}
                titulo={fila.Nombre}
                secundario={fila.Carnet}
                meta={[
                  `Esperadas ${fila.SesionesEsperadas} · Registros ${fila.RegistrosAsistencia}`,
                  `P ${fila.Presentes} · A ${fila.Ausentes} · T ${fila.Tardanzas} · J ${fila.Justificados} · Sin registro ${fila.SesionesSinRegistro}`,
                ].join(' · ')}
                destacado={etiquetaPorcentaje(fila.PorcentajeAsistencia)}
                estado={
                  <>
                    <Chip
                      size="small"
                      color={colorEstadoInscripcion(fila.EstadoInscripcion)}
                      label={fila.EstadoInscripcion}
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
                    {fila.EsOficial ? null : (
                      <Chip
                        size="small"
                        variant="outlined"
                        label="No oficial"
                        sx={{ height: 22, fontSize: '0.75rem' }}
                      />
                    )}
                  </>
                }
              />
            ))}
          </ListaCompacta>
        ) : (
          <DataGrid
            rows={data}
            columns={columnas}
            getRowId={(fila) => fila.IdEstudiante}
            autoHeight
            disableRowSelectionOnClick
            pageSizeOptions={[25, 50, 100]}
            initialState={{ pagination: { paginationModel: { pageSize: 50 } } }}
          />
        )
      ) : null}
    </Stack>
  )
}
