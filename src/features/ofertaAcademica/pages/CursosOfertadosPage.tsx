import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { useCursos } from '@/features/cursos/hooks/useCursos'
import type { CursoOfertadoResumen } from '@/features/cursos/types'
import { coincideBusqueda } from '@/features/estudiantes/utils/normalizarTexto'
import { CursoOfertadoFormDialog } from '@/features/ofertaAcademica/components/CursoOfertadoFormDialog'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { sxAccionDiscreta } from '@/shared/components/presentacion/estilos'
import { TablaCompacta } from '@/shared/components/presentacion/TablaCompacta'

function AccionesCurso({
  id,
  onEditar,
}: {
  id: number
  onEditar: (id: number) => void
}) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
      <Button size="small" onClick={() => onEditar(id)} sx={sxAccionDiscreta}>
        Editar
      </Button>
      <Button
        size="small"
        component={Link}
        to={`/academico/cursos-ofertados/${id}/horarios`}
        sx={sxAccionDiscreta}
      >
        Horarios
      </Button>
    </Stack>
  )
}

function ListaCursosOfertados({
  items,
  onEditar,
}: {
  items: CursoOfertadoResumen[]
  onEditar: (id: number) => void
}) {
  const theme = useTheme()
  const esMovil = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true })

  if (esMovil) {
    return (
      <ListaCompacta>
        {items.map((item) => (
          <RecursoFila
            key={item.idCursoOfertado}
            titulo={item.asignatura}
            secundario={[item.grupo, item.carrera].filter(Boolean).join(' · ')}
            meta={[item.docente, item.aula].filter(Boolean).join(' · ')}
            acciones={<AccionesCurso id={item.idCursoOfertado} onEditar={onEditar} />}
          />
        ))}
      </ListaCompacta>
    )
  }

  return (
    <TablaCompacta>
      <TableHead>
        <TableRow>
          <TableCell>Asignatura</TableCell>
          <TableCell>Grupo</TableCell>
          <TableCell>Carrera</TableCell>
          <TableCell>Docente</TableCell>
          <TableCell>Aula</TableCell>
          <TableCell align="right">Acciones</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.idCursoOfertado} hover>
            <TableCell>{item.asignatura}</TableCell>
            <TableCell>{item.grupo}</TableCell>
            <TableCell>{item.carrera}</TableCell>
            <TableCell>{item.docente}</TableCell>
            <TableCell>{item.aula}</TableCell>
            <TableCell align="right">
              <AccionesCurso id={item.idCursoOfertado} onEditar={onEditar} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </TablaCompacta>
  )
}

export function CursosOfertadosPage() {
  const { data, isPending, isError, error } = useCursos()
  const [consulta, setConsulta] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const [editandoId, setEditandoId] = useState<number | null>(null)

  const filtrados = useMemo(
    () =>
      (data ?? []).filter(
        (item) =>
          coincideBusqueda(item.asignatura, consulta) ||
          coincideBusqueda(item.grupo, consulta) ||
          coincideBusqueda(item.carrera, consulta) ||
          coincideBusqueda(item.docente, consulta),
      ),
    [consulta, data],
  )

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando cursos ofertados…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo="Cursos ofertados"
        descripcion="Misma lista que alimenta Mis cursos. Los horarios se gestionan desde cada curso."
      />
      <TextField
        label="Buscar"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        fullWidth
      />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nuevo curso
      </Button>
      {filtrados.length === 0 ? (
        <Typography color="text.secondary">No hay cursos que coincidan.</Typography>
      ) : (
        <ListaCursosOfertados items={filtrados} onEditar={setEditandoId} />
      )}
      {nuevo ? <CursoOfertadoFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editandoId ? (
        <CursoOfertadoFormDialog
          open
          id={editandoId}
          onClose={() => setEditandoId(null)}
        />
      ) : null}
    </Stack>
  )
}
