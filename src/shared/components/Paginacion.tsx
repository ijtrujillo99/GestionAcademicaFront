import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useId } from 'react'
import { TAMANOS_PAGINA } from '@/shared/api/paged'

export type PaginacionProps = {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

function etiquetaRango(page: number, pageSize: number, totalItems: number): string {
  if (totalItems === 0) {
    return 'Mostrando 0 de 0'
  }

  const desde = (page - 1) * pageSize + 1
  const hasta = Math.min(page * pageSize, totalItems)
  return `Mostrando ${desde}–${hasta} de ${totalItems}`
}

export function Paginacion({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: PaginacionProps) {
  const theme = useTheme()
  const idEtiqueta = useId()
  const esMovil = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })
  const hayVariasPaginas = totalPages > 1 && totalItems > 0
  const paginaActual = Math.max(page, 1)
  const paginas = Math.max(totalPages, 0)

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        flexWrap: 'wrap',
      }}
    >
      <Typography color="text.secondary" variant="body2">
        {etiquetaRango(paginaActual, pageSize, totalItems)}
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        {hayVariasPaginas ? (
          esMovil ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'center' }}>
              <IconButton
                aria-label="Página anterior"
                disabled={paginaActual <= 1}
                onClick={() => onPageChange(paginaActual - 1)}
              >
                <ChevronLeftIcon />
              </IconButton>
              <Typography
                aria-current="page"
                aria-label={`Página ${paginaActual} de ${paginas}`}
                variant="body2"
              >
                {paginaActual} / {paginas}
              </Typography>
              <IconButton
                aria-label="Página siguiente"
                disabled={paginaActual >= paginas}
                onClick={() => onPageChange(paginaActual + 1)}
              >
                <ChevronRightIcon />
              </IconButton>
            </Stack>
          ) : (
            <Pagination
              color="primary"
              count={paginas}
              page={Math.min(paginaActual, paginas)}
              onChange={(_, siguiente) => onPageChange(siguiente)}
              siblingCount={1}
              boundaryCount={1}
              getItemAriaLabel={(tipo, numero, seleccionada) => {
                if (tipo === 'page') {
                  return seleccionada ? `Página ${numero}, actual` : `Ir a página ${numero}`
                }
                if (tipo === 'previous') {
                  return 'Página anterior'
                }
                if (tipo === 'next') {
                  return 'Página siguiente'
                }
                return `Ir a página ${numero}`
              }}
            />
          )
        ) : null}

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel id={idEtiqueta}>Filas por página</InputLabel>
          <Select
            labelId={idEtiqueta}
            label="Filas por página"
            value={pageSize}
            onChange={(evento) => onPageSizeChange(Number(evento.target.value))}
            inputProps={{ 'aria-label': 'Filas por página' }}
          >
            {TAMANOS_PAGINA.map((tamano) => (
              <MenuItem key={tamano} value={tamano}>
                {tamano}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>
    </Stack>
  )
}
