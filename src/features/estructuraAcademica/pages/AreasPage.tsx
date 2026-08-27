import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { AreaFormDialog } from '@/features/estructuraAcademica/components/AreaFormDialog'
import { useAreas } from '@/features/estructuraAcademica/hooks/useAreas'
import type { AreaConocimiento } from '@/features/estructuraAcademica/types'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function AreasPage() {
  const { data, isPending, isError, error } = useAreas()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<AreaConocimiento | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (area) =>
          coincideBusqueda(area.nombre, consulta) ||
          coincideBusqueda(area.descripcion ?? '', consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando áreas…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo titulo="Áreas de conocimiento" descripcion="Catálogo de áreas. Sin DELETE: usa Activo." />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nueva área
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay áreas que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((area) => (
            <RecursoFila
              key={area.idAreaConocimiento}
              titulo={area.nombre}
              secundario={area.descripcion ?? undefined}
              activo={area.activo}
              onEditar={() => setEditando(area)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <AreaFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <AreaFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
