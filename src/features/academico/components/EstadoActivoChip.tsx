import Chip from '@mui/material/Chip'

export function EstadoActivoChip({ activo }: { activo: boolean }) {
  return (
    <Chip
      size="small"
      color={activo ? 'success' : 'default'}
      label={activo ? 'Activo' : 'Inactivo'}
      sx={{ height: 22, fontSize: '0.75rem' }}
    />
  )
}
