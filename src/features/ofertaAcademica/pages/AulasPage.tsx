import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { AulaFormDialog } from '@/features/ofertaAcademica/components/AulaFormDialog'
import { useAulas } from '@/features/ofertaAcademica/hooks/useAulas'
import type { Aula } from '@/features/ofertaAcademica/types'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function AulasPage() {
  const { data, isPending, isError, error } = useAulas()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Aula | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (item) =>
          coincideBusqueda(item.nombre, consulta) ||
          coincideBusqueda(item.codigoAula, consulta) ||
          coincideBusqueda(item.ubicacion ?? '', consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando aulas…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo titulo="Aulas" descripcion="Espacios físicos para la oferta de cursos." />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nueva aula
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay aulas que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((item) => (
            <RecursoFila
              key={item.idAula}
              titulo={item.nombre}
              secundario={[item.codigoAula, `Capacidad ${item.capacidad}`, item.ubicacion]
                .filter(Boolean)
                .join(' · ')}
              activo={item.activo}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <AulaFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? <AulaFormDialog open inicial={editando} onClose={() => setEditando(null)} /> : null}
    </Stack>
  )
}
