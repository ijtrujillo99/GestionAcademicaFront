import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import BottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import Paper from '@mui/material/Paper'
import { useLocation, useNavigate } from 'react-router-dom'
import { destinoSeccion, seccionPrincipal, type SeccionPrincipal } from '@/app/layout/navegacion'

export function NavegacionInferior() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const seccion = seccionPrincipal(pathname)

  return (
    <Paper
      component="nav"
      aria-label="Principal"
      elevation={8}
      sx={{
        display: { xs: 'block', md: 'none' },
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 'appBar',
        pb: 'env(safe-area-inset-bottom)',
        bgcolor: 'primary.dark',
        color: 'primary.contrastText',
      }}
    >
      <BottomNavigation
        showLabels
        value={seccion}
        onChange={(_, siguiente: SeccionPrincipal) => {
          navigate(destinoSeccion(siguiente))
        }}
        sx={{
          bgcolor: 'transparent',
          '& .MuiBottomNavigationAction-root': {
            color: 'primary.light',
            minWidth: 72,
          },
          '& .Mui-selected': {
            color: 'primary.contrastText',
            fontWeight: 700,
          },
        }}
      >
        <BottomNavigationAction
          value="cursos"
          label="Mis cursos"
          icon={<MenuBookOutlinedIcon />}
        />
        <BottomNavigationAction
          value="estudiantes"
          label="Estudiantes"
          icon={<PeopleOutlinedIcon />}
        />
        <BottomNavigationAction
          value="academico"
          label="Académico"
          icon={<AccountBalanceOutlinedIcon />}
        />
      </BottomNavigation>
    </Paper>
  )
}
