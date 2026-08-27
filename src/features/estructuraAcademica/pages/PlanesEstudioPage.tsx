import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { PlanFormDialog } from '@/features/estructuraAcademica/components/PlanFormDialog'
import { useCarreras } from '@/features/estructuraAcademica/hooks/useCarreras'
import { usePlanesDeCarrera } from '@/features/estructuraAcademica/hooks/usePlanes'
import type { PlanEstudio } from '@/features/estructuraAcademica/types'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'
import { sxAccionDiscreta } from '@/shared/components/presentacion/estilos'

export function PlanesEstudioPage() {
  const carreras = useCarreras()
  const [idCarreraElegida, setIdCarreraElegida] = useState<number | undefined>()
  const listaCarreras = carreras.data ?? []
  const idCarrera =
    listaCarreras.some((carrera) => carrera.idCarrera === idCarreraElegida)
      ? idCarreraElegida!
      : (listaCarreras[0]?.idCarrera ?? 0)
  const planes = usePlanesDeCarrera(idCarrera)
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<PlanEstudio | null>(null)

  if (carreras.isPending) {
    return <EstadoCarga etiqueta="Cargando carreras…" />
  }

  if (carreras.isError) {
    return <ErrorCarga error={carreras.error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo="Planes de estudio"
        descripcion="No hay listado global: elige una carrera y gestiona sus planes."
      />
      {listaCarreras.length === 0 ? (
        <Typography color="text.secondary">
          Primero crea una carrera para poder agregar planes.
        </Typography>
      ) : (
        <>
          <FormControl fullWidth>
            <InputLabel id="carrera-planes">Carrera</InputLabel>
            <Select
              labelId="carrera-planes"
              label="Carrera"
              value={idCarrera || ''}
              onChange={(evento) => setIdCarreraElegida(Number(evento.target.value))}
            >
              {listaCarreras.map((carrera) => (
                <MenuItem key={carrera.idCarrera} value={carrera.idCarrera}>
                  {carrera.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<AddOutlinedIcon />}
            disabled={!idCarrera}
            onClick={() => setNuevo(true)}
          >
            Nuevo plan
          </Button>
          {planes.isPending ? <EstadoCarga etiqueta="Cargando planes…" /> : null}
          {planes.isError ? <ErrorCarga error={planes.error} /> : null}
          {planes.data && planes.data.length === 0 ? (
            <Typography color="text.secondary">Esta carrera aún no tiene planes.</Typography>
          ) : null}
          {planes.data && planes.data.length > 0 ? (
            <ListaCompacta>
              {planes.data.map((plan) => (
                <RecursoFila
                  key={plan.idPlanEstudio}
                  titulo={plan.nombre}
                  secundario={`Inicio ${plan.anioInicio}`}
                  activo={plan.activo}
                  onEditar={() => setEditando(plan)}
                  acciones={
                    <Button
                      size="small"
                      component={Link}
                      to={`/academico/planes-estudio/${plan.idPlanEstudio}/asignaturas`}
                      sx={sxAccionDiscreta}
                    >
                      Asignaturas
                    </Button>
                  }
                />
              ))}
            </ListaCompacta>
          ) : null}
        </>
      )}
      {nuevo && idCarrera ? (
        <PlanFormDialog open idCarrera={idCarrera} onClose={() => setNuevo(false)} />
      ) : null}
      {editando ? (
        <PlanFormDialog
          open
          idCarrera={idCarrera}
          inicial={editando}
          onClose={() => setEditando(null)}
        />
      ) : null}
    </Stack>
  )
}
