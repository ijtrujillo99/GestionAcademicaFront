export function colorEstadoAsistencia(nombre: string): 'success' | 'error' | 'warning' | 'info' {
  if (nombre === 'Presente') {
    return 'success'
  }
  if (nombre === 'Ausente') {
    return 'error'
  }
  if (nombre === 'Tardanza') {
    return 'warning'
  }
  return 'info'
}
