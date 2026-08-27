import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type RecursoDetalle = {
  icono: ReactNode
  texto: string
}

export function ResourceCard({
  to,
  titulo,
  secundario,
  meta,
  destacado,
  detalles,
  accion = 'Abrir',
  acciones,
  estado,
  ariaLabel,
}: {
  to?: string
  titulo: string
  secundario?: string
  meta?: string
  destacado?: string
  detalles?: RecursoDetalle[]
  accion?: string
  acciones?: ReactNode
  estado?: ReactNode
  ariaLabel?: string
}) {
  const etiquetaEnlace = ariaLabel ?? (to ? `${accion} ${titulo}` : undefined)
  const contenido = (
    <CardContent sx={{ py: 1.25, px: 1.75, height: '100%' }}>
      <Stack spacing={0.5} sx={{ height: '100%' }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between', columnGap: 1.5 }}
        >
          <Typography
            component="h2"
            sx={{
              minWidth: 0,
              fontSize: '1rem',
              fontWeight: 650,
              lineHeight: 1.3,
              color: 'text.primary',
            }}
          >
            {titulo}
          </Typography>
          {destacado ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ flexShrink: 0, lineHeight: 1.3, pt: 0.15 }}
            >
              {destacado}
            </Typography>
          ) : null}
        </Stack>
        {secundario ? (
          <Typography variant="body2" color="text.secondary">
            {secundario}
          </Typography>
        ) : null}
        {meta ? (
          <Typography variant="body2" color="text.secondary">
            {meta}
          </Typography>
        ) : null}
        {detalles && detalles.length > 0 ? (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 0.5, sm: 2 }}
            useFlexGap
            sx={{ flexWrap: { sm: 'wrap' } }}
          >
            {detalles.map((item, indice) => (
              <Box
                key={`${indice}-${item.texto}`}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 0.75,
                  color: 'text.secondary',
                  minWidth: 0,
                }}
              >
                <Box sx={{ display: 'flex', mt: '1px', '& .MuiSvgIcon-root': { fontSize: 18 } }}>
                  {item.icono}
                </Box>
                <Typography variant="body2">{item.texto}</Typography>
              </Box>
            ))}
          </Stack>
        ) : null}
        {estado}
        {acciones ? (
          <Stack
            direction="row"
            spacing={0.5}
            sx={{ alignItems: 'center', justifyContent: 'space-between', pt: 0.25, mt: 'auto' }}
          >
            {acciones}
          </Stack>
        ) : to ? (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              color: 'primary.main',
              mt: 'auto',
              pt: 0.25,
              alignSelf: 'flex-end',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 650 }}>
              {accion}
            </Typography>
            <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </Box>
        ) : null}
      </Stack>
    </CardContent>
  )

  return (
    <Card>
      {to && !acciones ? (
        <CardActionArea
          component={Link}
          to={to}
          aria-label={etiquetaEnlace}
          sx={{ alignItems: 'stretch' }}
        >
          {contenido}
        </CardActionArea>
      ) : (
        contenido
      )}
    </Card>
  )
}
