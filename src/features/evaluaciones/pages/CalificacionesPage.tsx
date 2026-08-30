import { useMemo, useState } from 'react'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import InputAdornment from '@mui/material/InputAdornment'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useParams } from 'react-router-dom'
import { useEtiquetaMiga } from '@/app/layout/migasContexto'
import { AvisoGuardadoDialog } from '@/features/evaluaciones/components/AvisoGuardadoDialog'
import {
  CalificacionFilaCard,
  type BorradorCalificacion,
} from '@/features/evaluaciones/components/CalificacionFilaCard'
import { useCalificaciones, useGuardarCalificaciones } from '@/features/evaluaciones/hooks/useCalificaciones'
import { useEvaluacion } from '@/features/evaluaciones/hooks/useEvaluaciones'
import type { CalificacionCambio, CalificacionFila, EvaluacionCalificaciones } from '@/features/evaluaciones/types'
import {
  type AvisoGuardado,
  avisoErrorApi,
  avisoValidacionLocal,
} from '@/features/evaluaciones/utils/avisoError'
import { formatearPuntaje, parsearNota, textoNota } from '@/features/evaluaciones/utils/notas'
import { etiquetaTipo } from '@/features/evaluaciones/utils/tipos'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { PAGINA_INICIAL, TAMANOS_PAGINA, TAMANO_PAGINA_INICIAL } from '@/shared/api/paged'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { Paginacion } from '@/shared/components/Paginacion'
import { ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

type Borrador = Record<number, BorradorCalificacion>

function mapaInicial(filas: CalificacionFila[]): Borrador {
  const mapa: Borrador = {}
  for (const fila of filas) {
    mapa[fila.idInscripcion] = {
      puntaje: textoNota(fila.puntajeObtenido),
      observacion: fila.observacion ?? '',
    }
  }
  return mapa
}

function mismaNota(original: number | null, texto: string): boolean {
  const parseado = parsearNota(texto)
  if (original === null && parseado === null) {
    return true
  }
  if (original === null || parseado === null) {
    return false
  }
  return original === parseado
}

function mismaObservacion(original: string | null, texto: string): boolean {
  return (original ?? null) === (texto.trim() || null)
}

function filaSucia(fila: CalificacionFila, borrador: BorradorCalificacion | undefined): boolean {
  if (!borrador) {
    return false
  }
  return (
    !mismaNota(fila.puntajeObtenido, borrador.puntaje) ||
    !mismaObservacion(fila.observacion, borrador.observacion)
  )
}

export function CalificacionesPage() {
  const { cursoId, evaluacionId } = useParams()
  const idCurso = Number(cursoId)
  const idEvaluacion = Number(evaluacionId)
  const calificaciones = useCalificaciones(idEvaluacion)
  const evaluacion = useEvaluacion(idEvaluacion)

  if (!Number.isFinite(idEvaluacion) || idEvaluacion <= 0) {
    return <ErrorCarga error={new Error('Evaluación no válida')} />
  }

  if (calificaciones.isPending) {
    return <EstadoCarga etiqueta="Cargando calificaciones…" />
  }

  if (calificaciones.isError) {
    return <ErrorCarga error={calificaciones.error} />
  }

  return (
    <CalificacionesForm
      key={idEvaluacion}
      cursoId={idCurso}
      data={calificaciones.data}
      tipo={evaluacion.data?.tipo ?? null}
      semana={evaluacion.data?.semana ?? null}
      idTipoEvaluacion={evaluacion.data?.idTipoEvaluacion ?? 0}
    />
  )
}

function CalificacionesForm({
  cursoId,
  data,
  tipo,
  semana,
  idTipoEvaluacion,
}: {
  cursoId: number
  data: EvaluacionCalificaciones
  tipo: string | null
  semana: number | null
  idTipoEvaluacion: number
}) {
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })
  const guardar = useGuardarCalificaciones(data.idEvaluacion, cursoId)
  const [borrador, setBorrador] = useState(() => mapaInicial(data.filas))
  const [avisoExito, setAvisoExito] = useState<string | null>(null)
  const [aviso, setAviso] = useState<AvisoGuardado | null>(null)
  const [erroresNota, setErroresNota] = useState<Record<number, string>>({})
  const [consulta, setConsulta] = useState('')
  const [page, setPage] = useState(PAGINA_INICIAL)
  const [pageSize, setPageSize] = useState(TAMANO_PAGINA_INICIAL)
  useEtiquetaMiga('evaluacion', data.nombre ?? undefined)

  const filas = data.filas
  const maximo = data.puntajeMaximo

  const filtrados = useMemo(
    () =>
      filas.filter(
        (fila) =>
          coincideBusqueda(fila.nombre ?? '', consulta) ||
          coincideBusqueda(fila.carnet ?? '', consulta),
      ),
    [consulta, filas],
  )
  const totalItems = filtrados.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)
  const paginaSegura = Math.min(page, totalPages)
  const visibles = filtrados.slice((paginaSegura - 1) * pageSize, paginaSegura * pageSize)

  function cambiarConsulta(valor: string) {
    setConsulta(valor)
    setPage(PAGINA_INICIAL)
  }

  const sucias = useMemo(
    () => filas.filter((fila) => filaSucia(fila, borrador[fila.idInscripcion])),
    [borrador, filas],
  )

  function construirCambios(): {
    cambios: CalificacionCambio[]
    errores: Record<number, string>
    avisos: string[]
  } {
    const cambios: CalificacionCambio[] = []
    const errores: Record<number, string> = {}
    const avisos: string[] = []
    const tope = maximo.toFixed(2)

    for (const fila of sucias) {
      const actual = borrador[fila.idInscripcion]
      const nombre = fila.nombre?.trim() || fila.carnet?.trim() || `Inscripción ${fila.idInscripcion}`
      const nota = parsearNota(actual.puntaje)
      if (nota === null) {
        const detalle = 'escribe una nota. No se puede guardar vacío.'
        errores[fila.idInscripcion] = 'Escribe una nota. No se puede guardar vacío.'
        avisos.push(`${nombre}: ${detalle}`)
        continue
      }
      if (nota < 0 || nota > maximo) {
        const detalle = `la nota debe estar entre 0 y ${tope}.`
        errores[fila.idInscripcion] = `Debe estar entre 0 y ${tope}.`
        avisos.push(`${nombre}: ${detalle}`)
        continue
      }
      cambios.push({
        idInscripcion: fila.idInscripcion,
        puntajeObtenido: nota,
        observacion: actual.observacion.trim() || null,
      })
    }

    return { cambios, errores, avisos }
  }

  function actualizar(idInscripcion: number, siguiente: BorradorCalificacion) {
    setBorrador((actual) => ({ ...actual, [idInscripcion]: siguiente }))
    setErroresNota((actual) => {
      if (!actual[idInscripcion]) {
        return actual
      }
      const resto = { ...actual }
      delete resto[idInscripcion]
      return resto
    })
  }

  const columnas: GridColDef<CalificacionFila>[] = [
    { field: 'carnet', headerName: 'Carnet', flex: 0.7, minWidth: 110 },
    { field: 'nombre', headerName: 'Nombre', flex: 1.4, minWidth: 180 },
    {
      field: 'estadoInscripcion',
      headerName: 'Estado',
      flex: 0.7,
      minWidth: 110,
      renderCell: (params) =>
        params.value ? (
          <Chip size="small" color={colorEstadoInscripcion(String(params.value))} label={params.value} />
        ) : (
          '—'
        ),
    },
    {
      field: 'puntajeObtenido',
      headerName: 'Nota',
      width: 110,
      sortable: false,
      renderCell: (params) => (
        <TextField
          size="small"
          value={borrador[params.row.idInscripcion]?.puntaje ?? ''}
          placeholder="—"
          error={Boolean(erroresNota[params.row.idInscripcion])}
          onChange={(evento) =>
            actualizar(params.row.idInscripcion, {
              puntaje: evento.target.value,
              observacion: borrador[params.row.idInscripcion]?.observacion ?? '',
            })
          }
          slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': 'Nota' } }}
          sx={{ my: 0.5 }}
        />
      ),
    },
    {
      field: 'observacion',
      headerName: 'Observación',
      flex: 1,
      minWidth: 160,
      sortable: false,
      renderCell: (params) => (
        <TextField
          size="small"
          fullWidth
          value={borrador[params.row.idInscripcion]?.observacion ?? ''}
          onChange={(evento) =>
            actualizar(params.row.idInscripcion, {
              puntaje: borrador[params.row.idInscripcion]?.puntaje ?? '',
              observacion: evento.target.value,
            })
          }
          slotProps={{ htmlInput: { 'aria-label': 'Observación' } }}
          sx={{ my: 0.5 }}
        />
      ),
    },
  ]

  const meta = [
    tipo ? etiquetaTipo(tipo, idTipoEvaluacion) : null,
    semana !== null ? `Semana ${semana}` : null,
    `${formatearPuntaje(maximo)} puntos`,
    data.esObligatoria ? 'Obligatoria' : null,
  ].filter(Boolean)

  return (
    <Box sx={{ pb: 10 }}>
      <Typography variant="h2">{data.nombre}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {meta.join(' · ')}
      </Typography>

      {filas.length === 0 ? (
        <Typography color="text.secondary">No hay inscripciones para calificar.</Typography>
      ) : (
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
              : `${filas.length} ${filas.length === 1 ? 'estudiante' : 'estudiantes'}`}
          </Typography>

          {totalItems === 0 ? (
            <Typography color="text.secondary">
              {`No encontramos estudiantes para "${consulta.trim()}".`}
            </Typography>
          ) : (
            <Stack spacing={{ xs: 3.5, sm: 2 }}>
              {esMovil ? (
                <ListaCompacta>
                  {visibles.map((fila) => (
                    <CalificacionFilaCard
                      key={fila.idInscripcion}
                      fila={fila}
                      borrador={borrador[fila.idInscripcion] ?? { puntaje: '', observacion: '' }}
                      errorNota={erroresNota[fila.idInscripcion]}
                      onChange={(siguiente) => actualizar(fila.idInscripcion, siguiente)}
                    />
                  ))}
                </ListaCompacta>
              ) : (
                <DataGrid
                  rows={filtrados}
                  columns={columnas}
                  getRowId={(fila) => fila.idInscripcion}
                  autoHeight
                  disableRowSelectionOnClick
                  hideFooter
                  pageSizeOptions={[...TAMANOS_PAGINA]}
                  paginationModel={{ page: paginaSegura - 1, pageSize }}
                  onPaginationModelChange={(modelo) => {
                    setPage(modelo.page + 1)
                    setPageSize(modelo.pageSize)
                  }}
                  rowHeight={64}
                />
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
        }}
      >
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={sucias.length === 0 || guardar.isPending}
          onClick={() => {
            const { cambios, errores, avisos } = construirCambios()
            setErroresNota(errores)
            if (avisos.length > 0) {
              setAviso(
                avisoValidacionLocal(avisos, 'Corrige la nota antes de guardar.'),
              )
              return
            }
            guardar.mutate(cambios, {
              onSuccess: (siguiente) => {
                setAviso(null)
                setBorrador(mapaInicial(siguiente.filas))
                setAvisoExito('Calificaciones guardadas.')
              },
              onError: (error) => {
                setAviso(avisoErrorApi(error))
              },
            })
          }}
        >
          {guardar.isPending
            ? 'Guardando…'
            : sucias.length === 0
              ? 'Sin cambios'
              : `Guardar cambios (${sucias.length})`}
        </Button>
      </Box>

      <AvisoGuardadoDialog aviso={aviso} onClose={() => setAviso(null)} />

      <Snackbar
        open={avisoExito !== null}
        autoHideDuration={3000}
        onClose={() => setAvisoExito(null)}
        message={avisoExito}
      />
    </Box>
  )
}
