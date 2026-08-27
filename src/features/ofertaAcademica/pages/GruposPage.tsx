import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { GrupoFormDialog } from '@/features/ofertaAcademica/components/GrupoFormDialog'
import { useGrupos } from '@/features/ofertaAcademica/hooks/useGrupos'
import type { Grupo } from '@/features/ofertaAcademica/types'
import { etiquetaGrupo } from '@/features/ofertaAcademica/utils/etiquetas'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function GruposPage() {
  const { data, isPending, isError, error } = useGrupos()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<Grupo | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter((item) => {
        const etiqueta = etiquetaGrupo(item)
        return (
          coincideBusqueda(item.nombre, consulta) ||
          coincideBusqueda(item.codigoGrupo, consulta) ||
          coincideBusqueda(item.carrera ?? '', consulta) ||
          coincideBusqueda(etiqueta, consulta)
        )
      }),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando grupos…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo="Grupos"
        descripcion="La carrera se muestra desde el campo del grupo, no desde el código."
      />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nuevo grupo
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay grupos que coincidan.</Typography>
      ) : (
        <ListaCompacta>
          {filtrados.map((item) => (
            <RecursoFila
              key={item.idGrupo}
              titulo={item.nombre}
              secundario={etiquetaGrupo(item)}
              activo={item.activo}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <GrupoFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <GrupoFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
