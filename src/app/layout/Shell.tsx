import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { useTheme } from '@mui/material/styles'
import { Outlet } from 'react-router-dom'
import { BarraLateral } from '@/app/layout/BarraLateral'
import { Migas } from '@/app/layout/migas'
import { ProveedorMigas } from '@/app/layout/migasContexto'
import { ANCHO_BARRA, ANCHO_BARRA_COMPACTA, ALTO_NAV_INFERIOR } from '@/app/layout/navegacion'
import { NavegacionInferior } from '@/app/layout/NavegacionInferior'
import { useBarraLateralCompacta } from '@/app/layout/useBarraLateralCompacta'
import { mensajeError } from '@/shared/api/errors'
import { useSalud } from '@/shared/hooks/useSalud'

export function Shell() {
  const salud = useSalud()
  const theme = useTheme()
  const { compacta, alternar } = useBarraLateralCompacta()
  const anchoNav = compacta ? ANCHO_BARRA_COMPACTA : ANCHO_BARRA

  return (
    <ProveedorMigas>
      <Box
        sx={{
          minHeight: '100svh',
          display: 'flex',
          '--ancho-nav': {
            xs: '0px',
            md: `${anchoNav}px`,
          },
          '--alto-nav-inf': {
            xs: `calc(${ALTO_NAV_INFERIOR}px + env(safe-area-inset-bottom))`,
            md: '0px',
          },
        }}
      >
        <BarraLateral compacta={compacta} onAlternar={alternar} />

        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Link
            href="#contenido"
            variant="body2"
            sx={{
              position: 'absolute',
              left: -9999,
              '&:focus': {
                left: 16,
                top: 16,
                zIndex: 'tooltip',
                bgcolor: 'background.paper',
                p: 1,
              },
            }}
          >
            Saltar al contenido
          </Link>

          {salud.isError ? (
            <Alert severity="error" square>
              {mensajeError(salud.error)} Enciende la API (`dotnet run --project src/Api`) y recarga.
            </Alert>
          ) : null}

          <Box
            component="main"
            id="contenido"
            sx={{
              flex: 1,
              width: '100%',
              maxWidth: 1280,
              mx: 'auto',
              px: { xs: 2, md: 3, lg: 4 },
              pt: { xs: 2, md: 3 },
              pb: {
                xs: `calc(var(--alto-nav-inf) + ${theme.spacing(6)})`,
                md: 3,
              },
            }}
          >
            <Migas />
            <Outlet />
          </Box>
        </Box>

        <NavegacionInferior />
      </Box>
    </ProveedorMigas>
  )
}
