import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { AsignaturaFormDialog } from '@/features/estructuraAcademica/components/AsignaturaFormDialog'
import { useAsignaturas } from '@/features/estructuraAcademica/hooks/useAsignaturas'
import type { Asignatura } from '@/features/estructuraAcademica/types'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function AsignaturasPage() {
  const { data, isPending, isError, error } = useAsignaturas()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Asignatura | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (item) =>
          coincideBusqueda(item.nombre, consulta) || coincideBusqueda(item.codigo ?? '', consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando asignaturas…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo="Asignaturas"
        descripcion="Catálogo de asignaturas. Créalas aquí antes de agregarlas a un plan."
      />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nueva asignatura
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay asignaturas que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((item) => (
            <RecursoFila
              key={item.idAsignatura}
              titulo={item.nombre}
              secundario={item.codigo ?? undefined}
              activo={item.activo}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <AsignaturaFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <AsignaturaFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
