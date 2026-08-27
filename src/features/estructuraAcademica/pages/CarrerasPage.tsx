import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { CarreraFormDialog } from '@/features/estructuraAcademica/components/CarreraFormDialog'
import { useCarreras } from '@/features/estructuraAcademica/hooks/useCarreras'
import type { Carrera } from '@/features/estructuraAcademica/types'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function CarrerasPage() {
  const { data, isPending, isError, error } = useCarreras()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Carrera | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (carrera) =>
          coincideBusqueda(carrera.nombre, consulta) ||
          coincideBusqueda(carrera.area ?? '', consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando carreras…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo="Carreras"
        descripcion="Cada carrera pertenece a un área de conocimiento."
      />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nueva carrera
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay carreras que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((carrera) => (
            <RecursoFila
              key={carrera.idCarrera}
              titulo={carrera.nombre}
              secundario={carrera.area ? `Área: ${carrera.area}` : undefined}
              activo={carrera.activo}
              onEditar={() => setEditando(carrera)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <CarreraFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <CarreraFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
