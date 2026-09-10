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
import { EncabezadoReporte } from '@/features/reportes/components/EncabezadoReporte'
import { FiltroAcumuladoNotas } from '@/features/reportes/components/FiltroAcumuladoNotas'
import { useReporteAcumuladoNotas } from '@/features/reportes/hooks/useReportes'
import type { ReporteAcumuladoNotasFila } from '@/features/reportes/types'
import { exportarAcumuladoNotasExcel } from '@/features/reportes/utils/exportarAcumuladoNotas'
import { exportarAcumuladoNotasPdf } from '@/features/reportes/utils/exportarAcumuladoNotasPdf'
import {
  etiquetaInclusionAcumulado,
  etiquetaNota,
  filtrosAcumuladoDesdeUrl,
} from '@/features/reportes/utils/presentacion'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

type FilaGrilla = ReporteAcumuladoNotasFila & { idFila: number }

const columnas: GridColDef<FilaGrilla>[] = [
  { field: 'CodigoSingu', headerName: 'Código', minWidth: 130 },
  { field: 'Nombre', headerName: 'Nombre', minWidth: 240, flex: 1 },
  {
    field: 'Notas',
    headerName: 'Notas',
    minWidth: 110,
    type: 'number',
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
  const encabezado = data?.encabezado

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
      <EncabezadoReporte
        cursoId={idCurso}
        titulo="Acumulado de notas"
        descripcion="Suma las notas según lo que incluya de cada parcial. Los totales vienen de la API."
        acciones={
          <BotonExportarAcumulado
            disabled={!hayFilas || exportando}
            exportando={exportando}
            onExportar={(formato) => void exportar(formato)}
          />
        }
        extra={<FiltroAcumuladoNotas />}
      />

      {encabezado ? (
        <div>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {[encabezado.Curso, encabezado.Grupo].filter(Boolean).join(' · ')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {[encabezado.Carrera, encabezado.Docente].filter(Boolean).join(' · ')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {encabezado.CantEstudiantes}{' '}
            {encabezado.CantEstudiantes === 1 ? 'estudiante' : 'estudiantes'} · Incluye{' '}
            {etiquetaInclusionAcumulado(filtros)}
          </Typography>
        </div>
      ) : null}

      {isPending ? <EstadoCarga etiqueta="Cargando reporte…" /> : null}
      {isError ? <ErrorCarga error={error} /> : null}
      {!isPending && !isError && data && data.filas.length === 0 ? (
        <Typography color="text.secondary">
          No hay estudiantes activos para este filtro.
        </Typography>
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
