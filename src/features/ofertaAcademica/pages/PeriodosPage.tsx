import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { EncabezadoCatalogo, ListaCompacta, RecursoFila } from '@/features/academico/components/RecursoFila'
import { PeriodoFormDialog } from '@/features/ofertaAcademica/components/PeriodoFormDialog'
import { usePeriodos } from '@/features/ofertaAcademica/hooks/usePeriodos'
import type { PeriodoAcademico } from '@/features/ofertaAcademica/types'
import { etiquetaPeriodo, fechaSoloDia } from '@/features/ofertaAcademica/utils/etiquetas'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function PeriodosPage() {
  const { data, isPending, isError, error } = usePeriodos()
  const [nuevo, setNuevo] = useState(false)
  const [editando, setEditando] = useState<PeriodoAcademico | null>(null)

  if (isPending) {
    return <EstadoCarga etiqueta="Cargando períodos…" />
  }

  if (isError) {
    return <ErrorCarga error={error} />
  }

  return (
    <Stack spacing={2}>
      <EncabezadoCatalogo titulo="Períodos académicos" descripcion="Año, semestre y fechas del ciclo." />
      <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => setNuevo(true)}>
        Nuevo período
      </Button>
      {(data ?? []).length === 0 ? (
        <Typography color="text.secondary">No hay períodos registrados.</Typography>
      ) : (
        <ListaCompacta>
          {(data ?? []).map((item) => (
            <RecursoFila
              key={item.idPeriodo}
              titulo={etiquetaPeriodo(item.anio, item.semestre)}
              secundario={`${fechaSoloDia(item.fechaInicio)} — ${fechaSoloDia(item.fechaFin)}`}
              activo={item.activo}
              onEditar={() => setEditando(item)}
            />
          ))}
        </ListaCompacta>
      )}
      {nuevo ? <PeriodoFormDialog open onClose={() => setNuevo(false)} /> : null}
      {editando ? (
        <PeriodoFormDialog open inicial={editando} onClose={() => setEditando(null)} />
      ) : null}
    </Stack>
  )
}
