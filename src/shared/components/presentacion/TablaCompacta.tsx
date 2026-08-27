import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableContainer from '@mui/material/TableContainer'
import type { ReactNode } from 'react'

export function TablaCompacta({ children }: { children: ReactNode }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" sx={{ '& .MuiTableCell-root': { py: 1, px: 1.5 } }}>
        {children}
      </Table>
    </TableContainer>
  )
}
