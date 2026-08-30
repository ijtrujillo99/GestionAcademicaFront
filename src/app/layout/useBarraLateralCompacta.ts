import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useState } from 'react'

const CLAVE = 'ga.barra-lateral-compacta'

function leerPreferencia(): boolean | null {
  try {
    const valor = window.localStorage.getItem(CLAVE)
    if (valor === '1') {
      return true
    }
    if (valor === '0') {
      return false
    }
  } catch {
    return null
  }

  return null
}

function guardarPreferencia(compacta: boolean) {
  try {
    window.localStorage.setItem(CLAVE, compacta ? '1' : '0')
  } catch {
    return
  }
}

export function useBarraLateralCompacta() {
  const theme = useTheme()
  const estrechaPorPantalla = useMediaQuery(theme.breakpoints.between('md', 'lg'), { noSsr: true })
  const [forzada, setForzada] = useState<boolean | null>(leerPreferencia)
  const compacta = forzada ?? estrechaPorPantalla

  function alternar() {
    const siguiente = !compacta
    setForzada(siguiente)
    guardarPreferencia(siguiente)
  }

  return { compacta, alternar }
}
