import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { EstadoActivoChip } from '@/features/academico/components/EstadoActivoChip'
import { sxAccionDiscreta } from '@/shared/components/presentacion/estilos'
import { FilaCompacta } from '@/shared/components/presentacion/ListaCompacta'

export { ListaCompacta } from '@/shared/components/presentacion/ListaCompacta'

export function RecursoFila({
  titulo,
  secundario,
  meta,
  destacado,
  activo,
  onEditar,
  acciones,
}: {
  titulo: string
  secundario?: string
  meta?: string
  destacado?: string
  activo?: boolean
  onEditar?: () => void
  acciones?: ReactNode
}) {
  return (
    <FilaCompacta
      titulo={titulo}
      secundario={secundario}
      meta={meta}
      destacado={destacado}
      estado={activo === undefined ? undefined : <EstadoActivoChip activo={activo} />}
      acciones={
        onEditar || acciones ? (
          <>
            {onEditar ? (
              <Button size="small" onClick={onEditar} sx={sxAccionDiscreta}>
                Editar
              </Button>
            ) : null}
            {acciones}
          </>
        ) : undefined
      }
    />
  )
}

export function EncabezadoCatalogo({
  titulo,
  descripcion,
}: {
  titulo: string
  descripcion?: string
}) {
  return (
    <Box>
      <Typography variant="h1">{titulo}</Typography>
      {descripcion ? <Typography color="text.secondary">{descripcion}</Typography> : null}
    </Box>
  )
}
