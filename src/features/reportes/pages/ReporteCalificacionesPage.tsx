import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef, type GridColumnVisibilityModel } from '@mui/x-data-grid'
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { useReporteCalificaciones } from '@/features/reportes/hooks/useReportes'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'
import { exportarCalificacionesExcel } from '@/features/reportes/utils/exportarCalificaciones'
import { exportarCalificacionesPdf } from '@/features/reportes/utils/exportarCalificacionesPdf'
import {
  clavesEvaluacion,
  esRetiradaSinNotasReales,
  etiquetaCeldaEvaluacion,
} from '@/features/reportes/utils/presentacion'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { PAGINA_INICIAL, TAMANOS_PAGINA, TAMANO_PAGINA_INICIAL } from '@/shared/api/paged'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { Paginacion } from '@/shared/components/Paginacion'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

export function ReporteCalificacionesPage() {
  const { cursoId } = useParams()
  const idCurso = Number(cursoId)
  const { data, isPending, isError, error } = useReporteCalificaciones(idCurso)
  const { curso } = useCurso(idCurso)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })
  const [exportando, setExportando] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [page, setPage] = useState(PAGINA_INICIAL)
  const [pageSize, setPageSize] = useState(TAMANO_PAGINA_INICIAL)
  const [visibilidadColumnas, setVisibilidadColumnas] = useState<GridColumnVisibilityModel>({})
  const dinamicas = useMemo(() => clavesEvaluacion(data ?? []), [data])
  const hayFilas = (data?.length ?? 0) > 0
  const visiblesEnGrilla = useMemo(
    () => (data ?? []).filter((fila) => !esRetiradaSinNotasReales(fila, dinamicas)),
    [data, dinamicas],
  )

  const filtrados = useMemo(
    () =>
      visiblesEnGrilla.filter(
        (fila) =>
          coincideBusqueda(fila.Carnet, consulta) ||
          coincideBusqueda(String(fila['Nombre Completo']), consulta),
      ),
    [consulta, visiblesEnGrilla],
  )
  const totalItems = filtrados.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)
  const paginaSegura = Math.min(page, totalPages)
  const visibles = filtrados.slice((paginaSegura - 1) * pageSize, paginaSegura * pageSize)

  function cambiarConsulta(valor: string) {
    setConsulta(valor)
    setPage(PAGINA_INICIAL)
  }

  async function exportar(formato: 'excel' | 'pdf') {
    if (!data?.length || columnasExportar.length === 0) {
      return
    }
    setExportando(true)
    try {
      if (formato === 'pdf') {
        await exportarCalificacionesPdf(data, curso, columnasExportar)
      } else {
        await exportarCalificacionesExcel(data, curso, columnasExportar)
      }
    } finally {
      setExportando(false)
    }
  }

  const columnas = useMemo((): GridColDef<ReporteCalificacionesFila>[] => {
    return [
      { field: 'Carnet', headerName: 'Carnet', width: 128, minWidth: 110 },
      {
        field: 'Nombre Completo',
        headerName: 'Nombre Completo',
        minWidth: 260,
        flex: 1,
      },
      ...dinamicas.map((clave) => ({
        field: clave,
        headerName: clave,
        width: 118,
        minWidth: 104,
        align: 'center' as const,
        headerAlign: 'center' as const,
        valueGetter: (_valor: unknown, fila: ReporteCalificacionesFila) => fila[clave],
        valueFormatter: (valor: string | number) => etiquetaCeldaEvaluacion(valor),
      })),
      {
        field: 'AcumuladoTotal',
        headerName: 'Acumulado',
        width: 112,
        type: 'number',
        align: 'center',
        headerAlign: 'center',
      },
    ]
  }, [dinamicas])

  const columnasExportar = useMemo(
    () =>
      columnas
        .filter((columna) => visibilidadColumnas[columna.field] !== false)
        .map((columna) => ({
          field: columna.field,
          headerName: columna.headerName ?? columna.field,
        })),
    [columnas, visibilidadColumnas],
  )

  return (
    <Stack spacing={2}>
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Calificaciones"
        descripcion="Matriz de evaluaciones y acumulados. Los valores vienen de la API."
        acciones={
          <BotonExportarCalificaciones
            disabled={!hayFilas || exportando || columnasExportar.length === 0}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
      />

      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && (data?.length ?? 0) === 0 ? (
        <Typography color="text.secondary">No hay calificaciones para este curso.</Typography>
      ) : null}

      {!isPending && !isError && data && data.length > 0 ? (
        <Stack spacing={2}>
          <TextField
            label="Buscar por nombre o carnet"
            value={consulta}
            onChange={(evento) => cambiarConsulta(evento.target.value)}
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Typography variant="caption" color="text.secondary">
            {consulta.trim()
              ? `${totalItems} ${totalItems === 1 ? 'resultado' : 'resultados'}`
              : `${visiblesEnGrilla.length} ${visiblesEnGrilla.length === 1 ? 'estudiante' : 'estudiantes'}`}
          </Typography>

          {totalItems === 0 ? (
            <Typography color="text.secondary">
              {consulta.trim()
                ? `No encontramos estudiantes para "${consulta.trim()}".`
                : 'No hay estudiantes para mostrar.'}
            </Typography>
          ) : (
            <Stack spacing={{ xs: 3.5, sm: 2 }}>
              {esMovil ? (
                <ListaCompacta>
                  {visibles.map((fila) => (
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
                    rows={filtrados}
                    columns={columnas}
                    getRowId={(fila) => fila.IdInscripcion || fila.Carnet}
                    autoHeight
                    disableRowSelectionOnClick
                    hideFooter
                    columnVisibilityModel={visibilidadColumnas}
                    onColumnVisibilityModelChange={setVisibilidadColumnas}
                    pageSizeOptions={[...TAMANOS_PAGINA]}
                    paginationModel={{ page: paginaSegura - 1, pageSize }}
                    onPaginationModelChange={(modelo) => {
                      setPage(modelo.page + 1)
                      setPageSize(modelo.pageSize)
                    }}
                    columnHeaderHeight={dinamicas.length > 0 ? 132 : 56}
                    sx={{
                      '& .MuiDataGrid-columnHeaderTitle': {
                        whiteSpace: 'normal',
                        lineHeight: 1.25,
                        textAlign: 'center',
                      },
                      '& .MuiDataGrid-row:nth-of-type(even)': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  />
                </Box>
              )}

              <Paginacion
                page={paginaSegura}
                pageSize={pageSize}
                totalItems={totalItems}
                totalPages={totalPages}
                onPageChange={setPage}
                onPageSizeChange={(siguiente) => {
                  setPageSize(siguiente)
                  setPage(PAGINA_INICIAL)
                }}
              />
            </Stack>
          )}
        </Stack>
      ) : null}
    </Stack>
  )
}

function BotonExportarCalificaciones({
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
