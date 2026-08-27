import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { useReporteCalificaciones } from '@/features/reportes/hooks/useReportes'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'
import { clavesEvaluacion, etiquetaCeldaEvaluacion } from '@/features/reportes/utils/presentacion'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

export function ReporteCalificacionesPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const { data, isPending, isError, error } = useReporteCalificaciones(idCurso)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))
  const dinamicas = useMemo(() => clavesEvaluacion(data ?? []), [data])

  const columnas = useMemo((): GridColDef<ReporteCalificacionesFila>[] => {
    return [
      { field: 'Carnet', headerName: 'Carnet', minWidth: 120 },
      { field: 'Nombre Completo', headerName: 'Nombre Completo', minWidth: 220, flex: 1 },
      ...dinamicas.map((clave) => ({
        field: clave,
        headerName: clave,
        minWidth: 180,
        valueGetter: (_valor: unknown, fila: ReporteCalificacionesFila) => fila[clave],
        valueFormatter: (valor: string | number) => etiquetaCeldaEvaluacion(valor),
      })),
      { field: 'AcumuladoTotal', headerName: 'Acumulado', minWidth: 120, type: 'number' },
    ]
  }, [dinamicas])

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Calificaciones"
        descripcion="Matriz de evaluaciones y acumulados. Los valores vienen de la API."
      />
      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && (data?.length ?? 0) === 0 ? (
        <Typography color="text.secondary">No hay calificaciones para este curso.</Typography>
      ) : null}
      {!isPending && !isError && data && data.length > 0 ? (
        esMovil ? (
          <ListaCompacta>
            {data.map((fila) => (
              <FilaCompacta
                key={fila.Carnet}
                titulo={String(fila['Nombre Completo'])}
                secundario={fila.Carnet}
                destacado={`Acumulado ${fila.AcumuladoTotal}`}
                meta={dinamicas
                  .map((clave) => `${clave}: ${etiquetaCeldaEvaluacion(fila[clave])}`)
                  .join(' · ')}
              />
            ))}
          </ListaCompacta>
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <DataGrid
              rows={data}
              columns={columnas}
              getRowId={(fila) => fila.Carnet}
              autoHeight
              disableRowSelectionOnClick
              pageSizeOptions={[25, 50, 100]}
              initialState={{ pagination: { paginationModel: { pageSize: 50 } } }}
            />
          </Box>
        )
      ) : null}
    </Stack>
  )
}
