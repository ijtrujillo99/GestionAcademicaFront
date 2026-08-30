import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import ListSubheader from '@mui/material/ListSubheader'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ANCHO_BARRA,
  ANCHO_BARRA_COMPACTA,
  esRutaEstructura,
  esRutaOferta,
  estructuraAcademica,
  ofertaAcademica,
  rutaActiva,
} from '@/app/layout/navegacion'

function ItemEnlace({
  to,
  etiqueta,
  icono,
  compacta,
  sangria = false,
}: {
  to: string
  etiqueta: string
  icono?: ReactNode
  compacta: boolean
  sangria?: boolean
}) {
  const { pathname } = useLocation()
  const activa = rutaActiva(pathname, to)
  const boton = (
    <ListItemButton
      component={Link}
      to={to}
      selected={activa}
      aria-current={activa ? 'page' : undefined}
      sx={{
        minHeight: 44,
        justifyContent: compacta ? 'center' : 'flex-start',
        px: compacta ? 1 : 2,
        pl: compacta ? 1 : sangria ? 4 : 2,
        borderLeft: 3,
        borderColor: activa ? 'primary.main' : 'transparent',
        color: activa ? 'text.primary' : 'inherit',
        '&.Mui-selected': {
          bgcolor: 'action.selected',
          fontWeight: 700,
        },
        '&.Mui-selected:hover': {
          bgcolor: 'action.selected',
        },
      }}
    >
      {icono ? (
        <ListItemIcon
          sx={{
            minWidth: compacta ? 0 : 36,
            color: activa ? 'primary.main' : 'primary.light',
            justifyContent: 'center',
          }}
        >
          {icono}
        </ListItemIcon>
      ) : null}
      {compacta ? null : (
        <ListItemText
          primary={etiqueta}
          slotProps={{
            primary: { variant: 'body2', sx: { fontWeight: activa ? 700 : 600 } },
          }}
        />
      )}
    </ListItemButton>
  )

  if (!compacta) {
    return boton
  }

  return (
    <Tooltip title={etiqueta} placement="right">
      {boton}
    </Tooltip>
  )
}

function EncabezadoGrupo({ etiqueta, to }: { etiqueta: string; to?: string }) {
  const sx = {
    bgcolor: 'transparent',
    color: 'primary.light',
    lineHeight: 2.5,
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    textDecoration: 'none',
    ...(to ? { '&:hover': { color: 'primary.contrastText' } } : {}),
  }

  if (to) {
    return (
      <ListSubheader component={Link} to={to} disableSticky sx={sx}>
        {etiqueta}
      </ListSubheader>
    )
  }

  return (
    <ListSubheader disableSticky sx={sx}>
      {etiqueta}
    </ListSubheader>
  )
}

export function BarraLateral({
  compacta,
  onAlternar,
}: {
  compacta: boolean
  onAlternar: () => void
}) {
  const { pathname } = useLocation()
  const enEstructura = esRutaEstructura(pathname)
  const enOferta = esRutaOferta(pathname)
  const [estructuraAbierta, setEstructuraAbierta] = useState(enEstructura)
  const [ofertaAbierta, setOfertaAbierta] = useState(enOferta)
  const [estructuraSegunRuta, setEstructuraSegunRuta] = useState(enEstructura)
  const [ofertaSegunRuta, setOfertaSegunRuta] = useState(enOferta)

  if (enEstructura !== estructuraSegunRuta) {
    setEstructuraSegunRuta(enEstructura)
    if (enEstructura) {
      setEstructuraAbierta(true)
    }
  }

  if (enOferta !== ofertaSegunRuta) {
    setOfertaSegunRuta(enOferta)
    if (enOferta) {
      setOfertaAbierta(true)
    }
  }

  const ancho = compacta ? ANCHO_BARRA_COMPACTA : ANCHO_BARRA

  return (
    <Box
      component="nav"
      aria-label="Principal"
      sx={{
        width: ancho,
        flexShrink: 0,
        bgcolor: 'primary.dark',
        color: 'primary.contrastText',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100svh',
        overflowY: 'auto',
        transition: (tema) => tema.transitions.create('width', { duration: 200 }),
      }}
    >
      <Box
        sx={{
          px: compacta ? 1 : 2,
          py: 2.5,
          display: 'flex',
          justifyContent: compacta ? 'center' : 'flex-start',
        }}
      >
        {compacta ? (
          <Tooltip title="Gestión Académica" placement="right">
            <Typography
              component={Link}
              to="/cursos"
              variant="subtitle1"
              sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 700 }}
            >
              GA
            </Typography>
          </Tooltip>
        ) : (
          <Typography
            component={Link}
            to="/cursos"
            variant="subtitle1"
            sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 700 }}
          >
            Gestión Académica
          </Typography>
        )}
      </Box>
      <Divider sx={{ borderColor: 'primary.light', opacity: 0.35 }} />

      {compacta ? (
        <List disablePadding sx={{ pt: 1 }}>
          <ItemEnlace compacta to="/cursos" etiqueta="Mis cursos" icono={<MenuBookOutlinedIcon />} />
          <ItemEnlace
            compacta
            to="/estudiantes"
            etiqueta="Estudiantes"
            icono={<PeopleOutlinedIcon />}
          />
          <ItemEnlace
            compacta
            to="/academico"
            etiqueta="Académico"
            icono={<AccountBalanceOutlinedIcon />}
          />
        </List>
      ) : (
        <List disablePadding>
          <EncabezadoGrupo etiqueta="OPERACIÓN" />
          <ItemEnlace to="/cursos" etiqueta="Mis cursos" icono={<MenuBookOutlinedIcon />} compacta={false} />

          <EncabezadoGrupo etiqueta="PERSONAS" />
          <ItemEnlace
            to="/estudiantes"
            etiqueta="Estudiantes"
            icono={<PeopleOutlinedIcon />}
            compacta={false}
          />

          <EncabezadoGrupo etiqueta="ACADÉMICO" to="/academico" />
          <ListItemButton
            onClick={() => setEstructuraAbierta((abierta) => !abierta)}
            aria-expanded={estructuraAbierta}
            aria-label="Estructura académica"
            sx={{ minHeight: 44, px: 2, color: 'inherit' }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'primary.light' }}>
              <AccountTreeOutlinedIcon />
            </ListItemIcon>
            <ListItemText
              primary="Estructura"
              slotProps={{
                primary: { variant: 'body2', sx: { fontWeight: enEstructura ? 700 : 600 } },
              }}
            />
            {estructuraAbierta ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </ListItemButton>
          <Collapse in={estructuraAbierta} timeout="auto" unmountOnExit>
            <List disablePadding>
              {estructuraAcademica.map((item) => (
                <ItemEnlace key={item.to} {...item} compacta={false} sangria />
              ))}
            </List>
          </Collapse>

          <ListItemButton
            onClick={() => setOfertaAbierta((abierta) => !abierta)}
            aria-expanded={ofertaAbierta}
            aria-label="Oferta académica"
            sx={{ minHeight: 44, px: 2, color: 'inherit' }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'primary.light' }}>
              <CalendarMonthOutlinedIcon />
            </ListItemIcon>
            <ListItemText
              primary="Oferta"
              slotProps={{
                primary: { variant: 'body2', sx: { fontWeight: enOferta ? 700 : 600 } },
              }}
            />
            {ofertaAbierta ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </ListItemButton>
          <Collapse in={ofertaAbierta} timeout="auto" unmountOnExit>
            <List disablePadding>
              {ofertaAcademica.map((item) => (
                <ItemEnlace key={item.to} {...item} compacta={false} sangria />
              ))}
            </List>
          </Collapse>
        </List>
      )}

      <Box sx={{ flex: 1 }} />
      <Divider sx={{ borderColor: 'primary.light', opacity: 0.35 }} />
      <BotonColapsar compacta={compacta} onAlternar={onAlternar} />
    </Box>
  )
}

function BotonColapsar({ compacta, onAlternar }: { compacta: boolean; onAlternar: () => void }) {
  const etiqueta = compacta ? 'Expandir menú' : 'Contraer menú'
  const boton = (
    <ListItemButton
      onClick={onAlternar}
      aria-expanded={!compacta}
      aria-label={etiqueta}
      sx={{
        minHeight: 44,
        justifyContent: compacta ? 'center' : 'flex-start',
        px: compacta ? 1 : 2,
        color: 'inherit',
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: compacta ? 0 : 36,
          color: 'primary.light',
          justifyContent: 'center',
        }}
      >
        {compacta ? <ChevronRightIcon /> : <ChevronLeftIcon />}
      </ListItemIcon>
      {compacta ? null : (
        <ListItemText
          primary={etiqueta}
          slotProps={{
            primary: { variant: 'body2', sx: { fontWeight: 600 } },
          }}
        />
      )}
    </ListItemButton>
  )

  if (!compacta) {
    return boton
  }

  return (
    <Tooltip title={etiqueta} placement="right">
      {boton}
    </Tooltip>
  )
}
