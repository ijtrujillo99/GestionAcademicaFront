import { useMemo, useState, type ReactNode } from 'react'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useParams } from 'react-router-dom'
import { AsistenciaTabla } from '@/features/asistencia/components/AsistenciaTabla'
import { EditarTemaDialog } from '@/features/asistencia/components/EditarTemaDialog'
import { EstudianteAsistenciaCard } from '@/features/asistencia/components/EstudianteAsistenciaCard'
import { useAsistencia } from '@/features/asistencia/hooks/useAsistencia'
import { useGuardarAsistencia } from '@/features/asistencia/hooks/useGuardarAsistencia'
import type { AsistenciaCambio, ClaseAsistencia } from '@/features/asistencia/types'
import { exportarAsistenciaExcel } from '@/features/asistencia/utils/exportarAsistenciaExcel'
import { useCurso } from '@/features/cursos/hooks/useCursos'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { mensajeError } from '@/shared/api/errors'
import { PAGINA_INICIAL, TAMANO_PAGINA_INICIAL } from '@/shared/api/paged'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { Paginacion } from '@/shared/components/Paginacion'
import { etiquetaTema, fechaCorta } from '@/shared/utils/fechas'

type FiltroEstado = 'todos' | 'sin-registro' | string

function mapaInicial(data: ClaseAsistencia): Record<number, number | null> {
  const inicial: Record<number, number | null> = {}
  for (const fila of data.filas) {
    inicial[fila.idInscripcion] = fila.idEstadoAsistencia
  }
  return inicial
}

export function AsistenciaPage() {
  const { cursoId, claseId } = useParams()
  const idCurso = Number(cursoId)
  const idClase = Number(claseId)
  const { data, isPending, isError, error } = useAsistencia(idClase)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando lista…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return <AsistenciaForm key={idClase} cursoId={idCurso} data={data} />
}

function AsistenciaForm({ cursoId, data }: { cursoId: number; data: ClaseAsistencia }) {
  const guardar = useGuardarAsistencia(data.idClase, cursoId)
  const { curso } = useCurso(cursoId)
  const [borrador, setBorrador] = useState(() => mapaInicial(data))
  const [aviso, setAviso] = useState<string | null>(null)
  const [editandoTema, setEditandoTema] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos')
  const [page, setPage] = useState(PAGINA_INICIAL)
  const [pageSize, setPageSize] = useState(TAMANO_PAGINA_INICIAL)
  const [exportando, setExportando] = useState(false)
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })

  const cambios = useMemo((): AsistenciaCambio[] => {
    return data.filas.flatMap((fila) => {
      const elegido = borrador[fila.idInscripcion]
      if (elegido == null || elegido === fila.idEstadoAsistencia) {
        return []
      }

      return [
        {
          idInscripcion: fila.idInscripcion,
          idEstadoAsistencia: elegido,
          observacion: fila.observacion,
        },
      ]
    })
  }, [borrador, data])

  const idPresente = data.estados.find((estado) => estado.nombre === 'Presente')?.idEstadoAsistencia
  const idAusente = data.estados.find((estado) => estado.nombre === 'Ausente')?.idEstadoAsistencia
  const hayRegistros = data.filas.some((fila) => (borrador[fila.idInscripcion] ?? null) != null)
  const haySinRegistro = data.filas.some((fila) => (borrador[fila.idInscripcion] ?? null) == null)

  const filtrados = useMemo(() => {
    return data.filas.filter((fila) => {
      const coincideTexto =
        coincideBusqueda(fila.nombre, consulta) || coincideBusqueda(fila.carnet, consulta)
      if (!coincideTexto) {
        return false
      }

      const elegido = borrador[fila.idInscripcion] ?? null
      if (filtroEstado === 'todos') {
        return true
      }
      if (filtroEstado === 'sin-registro') {
        return elegido == null
      }
      return elegido === Number(filtroEstado)
    })
  }, [borrador, consulta, data.filas, filtroEstado])

  const totalItems = filtrados.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)
  const paginaSegura = Math.min(page, totalPages)
  const visibles = filtrados.slice((paginaSegura - 1) * pageSize, paginaSegura * pageSize)

  function cambiarConsulta(valor: string) {
    setConsulta(valor)
    setPage(PAGINA_INICIAL)
  }

  function cambiarFiltro(valor: FiltroEstado) {
    setFiltroEstado(valor)
    setPage(PAGINA_INICIAL)
  }

  function marcarTodosPresentes() {
    if (idPresente === undefined) {
      return
    }

    const siguiente: Record<number, number | null> = {}
    for (const fila of data.filas) {
      siguiente[fila.idInscripcion] = idPresente
    }
    setBorrador(siguiente)
  }

  function marcarSinRegistroAusentes() {
    if (idAusente === undefined) {
      return
    }

    setBorrador((actual) => {
      const siguiente = { ...actual }
      for (const fila of data.filas) {
        if ((siguiente[fila.idInscripcion] ?? null) == null) {
          siguiente[fila.idInscripcion] = idAusente
        }
      }
      return siguiente
    })
  }

  function seleccionar(idInscripcion: number, idEstado: number | null) {
    setBorrador((actual) => ({
      ...actual,
      [idInscripcion]: idEstado,
    }))
  }

  async function exportar() {
    if (filtrados.length === 0) {
      return
    }
    setExportando(true)
    try {
      await exportarAsistenciaExcel({
        filas: filtrados,
        estados: data.estados,
        borrador,
        fecha: data.fecha,
        tema: data.tema,
        curso,
      })
    } finally {
      setExportando(false)
    }
  }

  const etiquetaGuardar = guardar.isPending
    ? 'Guardando…'
    : cambios.length === 0
      ? 'Sin cambios'
      : esMovil
        ? `Guardar (${cambios.length})`
        : `Guardar cambios · ${cambios.length}`

  return (
    <Box sx={{ pb: 10 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
        <Typography color="text.secondary" sx={{ flex: 1, minWidth: 0 }}>
          {fechaCorta(data.fecha)} · {etiquetaTema(data.tema)}
        </Typography>
        <IconButton aria-label="Editar tema" onClick={() => setEditandoTema(true)}>
          <EditOutlinedIcon />
        </IconButton>
      </Box>

      {esMovil ? (
        <>
          <AccionesMasivasAsistencia
            idPresente={idPresente}
            idAusente={idAusente}
            mostrarAusentes={hayRegistros && haySinRegistro}
            onMarcarPresentes={marcarTodosPresentes}
            onMarcarAusentes={marcarSinRegistroAusentes}
            extra={
              <BotonExportarAsistencia
                disabled={filtrados.length === 0 || exportando}
                exportando={exportando}
                onClick={() => void exportar()}
              />
            }
            mb={2}
          />
          <Stack spacing={1.5}>
            {data.filas.map((fila) => (
              <EstudianteAsistenciaCard
                key={fila.idInscripcion}
                fila={fila}
                estados={data.estados}
                seleccionado={borrador[fila.idInscripcion] ?? null}
                onSeleccionar={(idEstado) => seleccionar(fila.idInscripcion, idEstado)}
              />
            ))}
          </Stack>
        </>
      ) : (
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
            <TextField
              label="Buscar estudiante"
              placeholder="Buscar estudiante…"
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
            <FormControl size="small" sx={{ minWidth: 180, flexShrink: 0 }}>
              <InputLabel id="filtro-estado-asistencia">Estado</InputLabel>
              <Select
                labelId="filtro-estado-asistencia"
                label="Estado"
                value={filtroEstado}
                onChange={(evento) => cambiarFiltro(evento.target.value)}
              >
                <MenuItem value="todos">Todos</MenuItem>
                <MenuItem value="sin-registro">Sin registro</MenuItem>
                {data.estados.map((estado) => (
                  <MenuItem key={estado.idEstadoAsistencia} value={String(estado.idEstadoAsistencia)}>
                    {estado.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <Typography variant="caption" color="text.secondary">
            {consulta.trim() || filtroEstado !== 'todos'
              ? `${totalItems} ${totalItems === 1 ? 'resultado' : 'resultados'}`
              : `${data.filas.length} ${data.filas.length === 1 ? 'estudiante' : 'estudiantes'}`}
          </Typography>

          <AccionesMasivasAsistencia
            idPresente={idPresente}
            idAusente={idAusente}
            mostrarAusentes={hayRegistros && haySinRegistro}
            onMarcarPresentes={marcarTodosPresentes}
            onMarcarAusentes={marcarSinRegistroAusentes}
            extra={
              <BotonExportarAsistencia
                disabled={filtrados.length === 0 || exportando}
                exportando={exportando}
                onClick={() => void exportar()}
              />
            }
          />

          {totalItems === 0 ? (
            <Typography color="text.secondary">No hay estudiantes que coincidan.</Typography>
          ) : (
            <>
              <AsistenciaTabla
                filas={visibles}
                estados={data.estados}
                borrador={borrador}
                onSeleccionar={seleccionar}
              />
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
            </>
          )}
        </Stack>
      )}

      <Box
        sx={{
          position: 'fixed',
          left: 'var(--ancho-nav, 0px)',
          right: 0,
          bottom: 'var(--alto-nav-inf, 0px)',
          p: 2,
          pb: 'calc(16px + env(safe-area-inset-bottom))',
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: { xs: 'stretch', sm: 'flex-end' },
        }}
      >
        <Box sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { sm: 280 } }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={cambios.length === 0 || guardar.isPending}
            onClick={() => {
              guardar.mutate(cambios, {
                onSuccess: (lista) => {
                  setBorrador(mapaInicial(lista))
                  setAviso('Asistencia guardada.')
                },
              })
            }}
          >
            {etiquetaGuardar}
          </Button>
          {guardar.isError ? (
            <Alert severity="error" sx={{ mt: 1 }}>
              {mensajeError(guardar.error)}
            </Alert>
          ) : null}
        </Box>
      </Box>

      <Snackbar
        open={aviso !== null}
        autoHideDuration={3000}
        onClose={() => setAviso(null)}
        message={aviso}
      />

      {editandoTema ? (
        <EditarTemaDialog
          open
          onClose={() => setEditandoTema(false)}
          cursoId={cursoId}
          claseId={data.idClase}
          tema={data.tema}
        />
      ) : null}
    </Box>
  )
}

function BotonExportarAsistencia({
  disabled,
  exportando,
  onClick,
}: {
  disabled: boolean
  exportando: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="outlined"
      startIcon={<FileDownloadOutlinedIcon />}
      disabled={disabled}
      onClick={onClick}
    >
      {exportando ? 'Exportando…' : 'Exportar a Excel'}
    </Button>
  )
}

function AccionesMasivasAsistencia({
  idPresente,
  idAusente,
  mostrarAusentes,
  onMarcarPresentes,
  onMarcarAusentes,
  extra,
  mb,
}: {
  idPresente: number | undefined
  idAusente: number | undefined
  mostrarAusentes: boolean
  onMarcarPresentes: () => void
  onMarcarAusentes: () => void
  extra?: ReactNode
  mb?: number
}) {
  if (idPresente === undefined && (!mostrarAusentes || idAusente === undefined) && !extra) {
    return null
  }

  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb }}>
      {idPresente !== undefined ? (
        <Button variant="outlined" onClick={onMarcarPresentes}>
          Marcar a todos presentes
        </Button>
      ) : null}
      {mostrarAusentes && idAusente !== undefined ? (
        <Button variant="outlined" color="error" onClick={onMarcarAusentes}>
          Marcar sin registro como ausentes
        </Button>
      ) : null}
      {extra}
    </Stack>
  )
}
