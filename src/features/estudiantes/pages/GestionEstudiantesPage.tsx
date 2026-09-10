import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import LinearProgress from '@mui/material/LinearProgress'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EstudianteFormDialog } from '@/features/estudiantes/components/EstudianteFormDialog'
import { ListaEstudiantes } from '@/features/estudiantes/components/ListaEstudiantes'
import { useEstudiantesLista } from '@/features/estudiantes/hooks/useEstudiantesLista'
import {
  parametrosListaDesdeUrl,
  searchParamsLista,
} from '@/features/estudiantes/utils/paginacionLista'
import { PAGINA_INICIAL } from '@/shared/api/paged'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { Paginacion } from '@/shared/components/Paginacion'

const DEBOUNCE_BUSQUEDA_MS = 350

export function GestionEstudiantesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { page, pageSize, q } = parametrosListaDesdeUrl(searchParams)
  const [textoBusqueda, setTextoBusqueda] = useState(q)
  const [qEnUrl, setQEnUrl] = useState(q)
  const [nuevoAbierto, setNuevoAbierto] = useState(false)
  const [idEditando, setIdEditando] = useState<number | null>(null)
  const { data, isPending, isError, isFetching, isPlaceholderData, error } = useEstudiantesLista({
    page,
    pageSize,
    q,
  })

  if (q !== qEnUrl) {
    setQEnUrl(q)
    setTextoBusqueda(q)
  }

  useEffect(() => {
    const id = window.setTimeout(() => {
      const siguiente = textoBusqueda.trim()
      if (siguiente === q) {
        return
      }

      setSearchParams(searchParamsLista({ page: PAGINA_INICIAL, pageSize, q: siguiente }))
    }, DEBOUNCE_BUSQUEDA_MS)

    return () => window.clearTimeout(id)
  }, [pageSize, q, setSearchParams, textoBusqueda])

  function irAPagina(siguiente: number) {
    setSearchParams(searchParamsLista({ page: siguiente, pageSize, q }))
  }

  function cambiarTamano(siguiente: number) {
    setSearchParams(searchParamsLista({ page: PAGINA_INICIAL, pageSize: siguiente, q }))
  }

  const totalItems = data?.totalItems ?? 0
  const items = data?.items ?? []
  const etiquetaTotal = `${totalItems} ${totalItems === 1 ? 'estudiante' : 'estudiantes'}`

  return (
    <Stack spacing={2}>
      <div>
        <Typography variant="h1">Gestión de estudiantes</Typography>
        <Typography color="text.secondary">
          Personas y matrícula. No depende de un curso del docente.
        </Typography>
        {!isPending || data ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {etiquetaTotal}
          </Typography>
        ) : null}
      </div>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'center' } }}
      >
        <TextField
          label="Buscar por nombre, carnet o código"
          value={textoBusqueda}
          onChange={(evento) => setTextoBusqueda(evento.target.value)}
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
        <Button
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={() => setNuevoAbierto(true)}
          sx={{ flexShrink: 0 }}
        >
          Nuevo estudiante
        </Button>
      </Stack>

      {isPending && !data ? <EstadoCarga etiqueta="Cargando estudiantes…" /> : null}

      {isError && !data ? (
        <ErrorCarga error={error} mensaje="No se pudieron cargar los estudiantes." />
      ) : null}

      {data ? (
        <>
          {isError ? (
            <ErrorCarga error={error} mensaje="No se pudieron cargar los estudiantes." />
          ) : null}

          <Box sx={{ height: 4 }}>
            {isFetching ? <LinearProgress aria-label="Cargando estudiantes" /> : null}
          </Box>

          <Stack spacing={{ xs: 3.5, sm: 2 }} sx={{ opacity: isPlaceholderData ? 0.65 : 1 }}>
            {totalItems === 0 ? (
              <Typography color="text.secondary">
                {q
                  ? `No encontramos estudiantes para "${q}".`
                  : 'No hay estudiantes registrados.'}
              </Typography>
            ) : (
              <ListaEstudiantes items={items} onEditar={setIdEditando} />
            )}

            <Paginacion
              page={page}
              pageSize={pageSize}
              totalItems={data.totalItems}
              totalPages={data.totalPages}
              onPageChange={irAPagina}
              onPageSizeChange={cambiarTamano}
            />
          </Stack>
        </>
      ) : null}

      {nuevoAbierto ? (
        <EstudianteFormDialog
          open
          onClose={() => setNuevoAbierto(false)}
          onCreado={() => {
            setSearchParams(searchParamsLista({ page: PAGINA_INICIAL, pageSize, q }))
          }}
        />
      ) : null}

      {idEditando ? (
        <EstudianteFormDialog
          open
          estudianteId={idEditando}
          onClose={() => setIdEditando(null)}
        />
      ) : null}
    </Stack>
  )
}
