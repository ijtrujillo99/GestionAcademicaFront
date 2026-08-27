import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useParams } from 'react-router-dom'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { useReporteSituacionAcademica } from '@/features/reportes/hooks/useReportes'
import type { ReporteSituacionAcademica } from '@/features/reportes/types'
import { colorResultadoAcademico } from '@/features/reportes/utils/colorResultado'
import { etiquetaNulo } from '@/features/reportes/utils/presentacion'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

const columnas: GridColDef<ReporteSituacionAcademica>[] = [
  { field: 'Carnet', headerName: 'Carnet', minWidth: 120 },
  { field: 'Nombre Completo', headerName: 'Nombre', minWidth: 200, flex: 1 },
  {
    field: 'EstadoInscripcion',
    headerName: 'Estado inscripción',
    minWidth: 140,
    renderCell: (params) => (
      <Chip size="small" color={colorEstadoInscripcion(params.value)} label={params.value} />
    ),
  },
  {
    field: 'ParcialI',
    headerName: 'Parcial I',
    minWidth: 100,
    valueFormatter: (value: number | null) => etiquetaNulo(value),
  },
  {
    field: 'ParcialII',
    headerName: 'Parcial II',
    minWidth: 100,
    valueFormatter: (value: number | null) => etiquetaNulo(value),
  },
  {
    field: 'NotaFinal',
    headerName: 'Nota final',
    minWidth: 110,
    valueFormatter: (value: number | null) => etiquetaNulo(value),
  },
  { field: 'EvaluacionesCalificadas', headerName: 'Calificadas', minWidth: 110, type: 'number' },
  { field: 'EvaluacionesPendientes', headerName: 'Pendientes', minWidth: 110, type: 'number' },
  {
    field: 'PuntajeTareaCurso',
    headerName: 'Tarea de curso',
    minWidth: 130,
    valueFormatter: (value: number | null) => etiquetaNulo(value),
  },
  { field: 'EstadoTareaCurso', headerName: 'Estado tarea', minWidth: 140 },
  {
    field: 'ResultadoAcademico',
    headerName: 'Resultado académico',
    minWidth: 180,
    renderCell: (params) => (
      <Chip size="small" color={colorResultadoAcademico(params.value)} label={params.value} />
    ),
  },
]

export function ReporteSituacionAcademicaPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const { data, isPending, isError, error } = useReporteSituacionAcademica(idCurso)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Situación académica"
        descripcion="Nota final, pendientes y resultado académico. El resultado lo define la API."
      />
      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && (data?.length ?? 0) === 0 ? (
        <Typography color="text.secondary">No hay situación académica para este curso.</Typography>
      ) : null}
      {!isPending && !isError && data && data.length > 0 ? (
        esMovil ? (
          <ListaCompacta>
            {data.map((fila) => (
              <FilaCompacta
                key={fila.IdEstudiante}
                titulo={fila['Nombre Completo']}
                secundario={fila.Carnet}
                destacado={`Nota ${etiquetaNulo(fila.NotaFinal)}`}
                meta={[
                  `Parcial I ${etiquetaNulo(fila.ParcialI)} · Parcial II ${etiquetaNulo(fila.ParcialII)}`,
                  `Calificadas ${fila.EvaluacionesCalificadas} · Pendientes ${fila.EvaluacionesPendientes}`,
                  `Tarea ${etiquetaNulo(fila.PuntajeTareaCurso)}${fila.EstadoTareaCurso ? ` · ${fila.EstadoTareaCurso}` : ''}`,
                ].join(' · ')}
                estado={
                  <>
                    <Chip
                      size="small"
                      color={colorEstadoInscripcion(fila.EstadoInscripcion)}
                      label={fila.EstadoInscripcion}
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
                    <Chip
                      size="small"
                      color={colorResultadoAcademico(fila.ResultadoAcademico)}
                      label={fila.ResultadoAcademico}
                      sx={{ height: 22, fontSize: '0.75rem' }}
                    />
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
