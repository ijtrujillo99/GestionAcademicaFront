import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { DocenteFormDialog } from '@/features/ofertaAcademica/components/DocenteFormDialog'
import { useDocentes } from '@/features/ofertaAcademica/hooks/useDocentes'
import type { Docente } from '@/features/ofertaAcademica/types'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function DocentesPage() {
  const { data, isPending, isError, error } = useDocentes()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Docente | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (item) =>
          coincideBusqueda(item.nombre, consulta) || coincideBusqueda(item.correo ?? '', consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando docentes…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo titulo="Docentes" descripcion="Catálogo de docentes para la oferta." />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nuevo docente
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay docentes que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((item) => (
            <RecursoFila
              key={item.idDocente}
              titulo={item.nombre}
              secundario={[item.correo, item.telefono].filter(Boolean).join(' · ') || undefined}
              activo={item.activo}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <DocenteFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <DocenteFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
