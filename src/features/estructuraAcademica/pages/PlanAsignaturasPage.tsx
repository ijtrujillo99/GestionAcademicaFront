import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEtiquetaMiga } from '@/app/layout/migasContexto'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { PlanDetalleFormDialog } from '@/features/estructuraAcademica/components/PlanDetalleFormDialog'
import { useAsignaturasDelPlan } from '@/features/estructuraAcademica/hooks/usePlanDetalle'
import { usePlan } from '@/features/estructuraAcademica/hooks/usePlanes'
import type { PlanDetalle } from '@/features/estructuraAcademica/types'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function PlanAsignaturasPage() {
  const { planId } = useParams()
  const idPlan = Number(planId)
  const plan = usePlan(idPlan)
  const detalle = useAsignaturasDelPlan(idPlan)
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<PlanDetalle | null>(null)
  useEtiquetaMiga('plan', plan.data?.nombre)

  if (!Number.isFinite(idPlan) || idPlan <= 0) {
    return <ErrorCarga error={new Error('Plan no válido')} />
  }

  if (plan.isPending || detalle.isPending) {
    return <EstadoCarga etiqueta="Cargando plan…" />
  }

  if (plan.isError) {
    return <ErrorCarga error={plan.error} />
  }

  if (detalle.isError) {
    return <ErrorCarga error={detalle.error} />
  }

  const filas = [...(detalle.data ?? [])].sort(
    (a, b) => a.semestrePlan - b.semestrePlan || (a.orden ?? 0) - (b.orden ?? 0),
  )

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo
        titulo={plan.data?.nombre ?? 'Asignaturas del plan'}
        descripcion="La asignatura debe existir en el catálogo. Este detalle no tiene estado Activo."
      />
      <Button component={Link} to="/academico/asignaturas" variant="text">
        Ir al catálogo de asignaturas
      </Button>
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Agregar asignatura
      </Button>
      {filas.length === 0 ? (
        <Typography color="text.secondary">Este plan aún no tiene asignaturas.</Typography>
      ) : (
        <ListaCompacta>
          {filas.map((item) => (
            <RecursoFila
              key={item.idPlanDetalle}
              titulo={item.asignatura ?? `Asignatura ${item.idAsignatura}`}
              secundario={[
                item.codigo,
                `Semestre ${item.semestrePlan}`,
                `${item.creditos} cr.`,
                item.esElectiva ? 'Electiva' : 'Obligatoria',
              ]
                .filter(Boolean)
                .join(' · ')}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? (
        <PlanDetalleFormDialog open idPlan={idPlan} onClose={() => setNuevo(false)} />
      ) : null}
      {editando ? (
        <PlanDetalleFormDialog
          open
          idPlan={idPlan}
          inicial={editando}
          onClose={() => setEditando(null)}
        />
      ) : null}
    </Stack>
  )
}
