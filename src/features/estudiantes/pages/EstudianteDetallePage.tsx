import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useEtiquetaMiga } from '@/app/layout/migasContexto'
import { EditarInscripcionDialog } from '@/features/estudiantes/components/EditarInscripcionDialog'
import { EstudianteFormDialog } from '@/features/estudiantes/components/EstudianteFormDialog'
import { InscribirEnCursoDialog } from '@/features/estudiantes/components/InscribirEnCursoDialog'
import { useEstudiante } from '@/features/estudiantes/hooks/useEstudiante'
import {
  type InscripcionDeEstudiante,
  useInscripcionesDeEstudiante,
} from '@/features/estudiantes/hooks/useInscripcionesDeEstudiante'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'
import { etiquetaCurso } from '@/features/estudiantes/utils/etiquetaCurso'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { sxAccionDiscreta } from '@/shared/components/presentacion/estilos'
import { DetailCard } from '@/shared/components/presentacion/DetailCard'
import { FilaCompacta, ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'
import { fechaCorta } from '@/shared/utils/fechas'

const chipDenso = { height: 22, fontSize: '0.75rem' }

export function EstudianteDetallePage() {
  const { estudianteId } = useParams()
  const id = Number(estudianteId)
  const detalle = useEstudiante(id)
  const matricula = useInscripcionesDeEstudiante(id)
  const [editandoFicha, setEditandoFicha] = useState(false)
  const [inscribirAbierto, setInscribirAbierto] = useState(false)
  const [editandoInscripcion, setEditandoInscripcion] = useState<InscripcionDeEstudiante | null>(null)

  const estudiante = detalle.data
  useEtiquetaMiga('estudiante', estudiante?.nombre)

  if (detalle.isPending) {
    return <EstadoCarga etiqueta="Cargando estudiante…" />
  }

  if (detalle.isError) {
    return <ErrorCarga error={detalle.error} />
  }

  if (!estudiante) {
    return <ErrorCarga error={new Error(`No se encontró el estudiante ${id}.`)} />
  }

  const ocupados = new Set(
    matricula.inscripciones.map((item) => item.curso.idCursoOfertado),
  )
  const cursosDisponibles = matricula.cursos.filter(
    (curso) => !ocupados.has(curso.idCursoOfertado),
  )

  return (
    <Stack spacing={2}>
      <div>
        <Typography variant="h1">{estudiante.nombre}</Typography>
        <Typography color="text.secondary">
          {[estudiante.carnet, estudiante.codigoPersona].filter(Boolean).join(' · ')}
        </Typography>
      </div>

      <DetailCard
        titulo="Datos personales"
        acciones={
          <Button size="small" onClick={() => setEditandoFicha(true)} sx={sxAccionDiscreta}>
            Editar estudiante
          </Button>
        }
      >
        <Stack spacing={0.5}>
          <Typography variant="body2">Código de persona: {estudiante.codigoPersona ?? ''}</Typography>
          <Typography variant="body2">Sexo: {estudiante.sexo}</Typography>
          <Typography variant="body2">Correo: {estudiante.correo ?? '—'}</Typography>
          <Typography variant="body2">Teléfono: {estudiante.telefono ?? '—'}</Typography>
          <Typography variant="body2">
            Fecha de nacimiento:{' '}
            {estudiante.fechaNacimiento ? fechaCorta(estudiante.fechaNacimiento) : '—'}
          </Typography>
          <Chip
            size="small"
            color={estudiante.activo ? 'success' : 'default'}
            label={estudiante.activo ? 'Activo' : 'Inactivo'}
            sx={{ ...chipDenso, alignSelf: 'flex-start', mt: 0.5 }}
          />
        </Stack>
      </DetailCard>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
        <Typography variant="h2" sx={{ flex: 1 }}>
          Inscripciones académicas
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={() => setInscribirAbierto(true)}
        >
          Inscribir en curso
        </Button>
      </Stack>

      {matricula.isPending ? <EstadoCarga etiqueta="Cargando inscripciones…" /> : null}
      {matricula.isError ? <ErrorCarga error={matricula.error} /> : null}

      {!matricula.isPending && !matricula.isError && matricula.inscripciones.length === 0 ? (
        <Typography color="text.secondary">
          Esta persona no está inscrita en ningún curso ofertado.
        </Typography>
      ) : null}

      {matricula.inscripciones.length > 0 ? (
        <ListaCompacta>
          {matricula.inscripciones.map((item) => (
            <FilaCompacta
              key={item.fila.idInscripcion}
              titulo={etiquetaCurso(item.curso)}
              secundario={[item.curso.docente, item.curso.aula].filter(Boolean).join(' · ')}
              meta={[
                `Inicio ${fechaCorta(item.fila.fechaInicio)}`,
                item.fila.fechaRetiro ? `Retiro ${fechaCorta(item.fila.fechaRetiro)}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              estado={
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  <Chip
                    size="small"
                    color={colorEstadoInscripcion(item.fila.estado)}
                    label={item.fila.estado}
                    sx={chipDenso}
                  />
                  <Chip
                    size="small"
                    variant="outlined"
                    label={item.fila.esOficial ? 'Oficial' : 'No oficial'}
                    sx={chipDenso}
                  />
                </Stack>
              }
              acciones={
                <Button size="small" onClick={() => setEditandoInscripcion(item)} sx={sxAccionDiscreta}>
                  Editar
                </Button>
              }
            />
          ))}
        </ListaCompacta>
      ) : null}

      {editandoFicha ? (
        <EstudianteFormDialog
          open
          estudianteId={id}
          onClose={() => setEditandoFicha(false)}
        />
      ) : null}

      {inscribirAbierto ? (
        <InscribirEnCursoDialog
          open
          onClose={() => setInscribirAbierto(false)}
          estudianteId={id}
          cursosDisponibles={cursosDisponibles}
        />
      ) : null}

      {editandoInscripcion ? (
        <EditarInscripcionDialog
          open
          onClose={() => setEditandoInscripcion(null)}
          cursoId={editandoInscripcion.curso.idCursoOfertado}
          fila={editandoInscripcion.fila}
          estados={editandoInscripcion.estados}
          etiquetaCurso={etiquetaCurso(editandoInscripcion.curso)}
        />
      ) : null}
    </Stack>
  )
}
