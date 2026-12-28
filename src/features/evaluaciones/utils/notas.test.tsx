import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CalificacionFilaCard } from '@/features/evaluaciones/components/CalificacionFilaCard'
import {
  etiquetaNota,
  parsearNota,
  textoNota,
} from '@/features/evaluaciones/utils/notas'
import { colorResultadoAcademico } from '@/features/reportes/utils/colorResultado'
import {
  etiquetaCeldaEvaluacion,
  etiquetaNulo,
} from '@/features/reportes/utils/presentacion'
import { renderWithProviders } from '@/test/renderWithProviders'

describe('representación de notas: null vs 0', () => {
  it('muestra el placeholder actual cuando la nota es null y 0 cuando es un cero válido', () => {
    expect(etiquetaNota(null)).toBe('—')
    expect(etiquetaNota(0)).toBe('0')
    expect(textoNota(null)).toBe('')
    expect(textoNota(0)).toBe('0')
    expect(etiquetaNulo(null)).toBe('—')
    expect(etiquetaNulo(0)).toBe('0')
    expect(etiquetaCeldaEvaluacion('sin evaluar')).toBe('Sin evaluar')
    expect(etiquetaCeldaEvaluacion(0)).toBe('0')
    expect(etiquetaCeldaEvaluacion('0')).toBe('0')
  })

  it('parsearNota trata el vacío como null y el 0 como cero', () => {
    expect(parsearNota('')).toBeNull()
    expect(parsearNota('   ')).toBeNull()
    expect(parsearNota('0')).toBe(0)
    expect(parsearNota('7,5')).toBe(7.5)
  })

  it('asigna color a los resultados académicos que entrega la API', () => {
    expect(colorResultadoAcademico('Aprobado')).toBe('success')
    expect(colorResultadoAcademico('Reprobado')).toBe('error')
    expect(colorResultadoAcademico('En curso')).toBe('info')
    expect(colorResultadoAcademico('No aprobado - Tarea de Curso')).toBe('warning')
    expect(colorResultadoAcademico('Retirado')).toBe('default')
  })

  it('en la fila de calificación, null queda vacío y 0 se muestra como 0', () => {
    const { rerender } = renderWithProviders(
      <CalificacionFilaCard
        fila={{
          idInscripcion: 1,
          idEstudiante: 1,
          carnet: '2026001',
          nombre: 'Ana Pérez',
          esOficial: true,
          estadoInscripcion: 'Activa',
          puntajeObtenido: null,
          observacion: null,
        }}
        borrador={{ puntaje: textoNota(null), observacion: '' }}
        onChange={() => undefined}
      />,
    )

    expect(screen.getByLabelText('Nota')).toHaveValue('')
    expect(screen.getByLabelText('Nota')).toHaveAttribute('placeholder', '—')

    rerender(
      <CalificacionFilaCard
        fila={{
          idInscripcion: 1,
          idEstudiante: 1,
          carnet: '2026001',
          nombre: 'Ana Pérez',
          esOficial: true,
          estadoInscripcion: 'Activa',
          puntajeObtenido: 0,
          observacion: null,
        }}
        borrador={{ puntaje: textoNota(0), observacion: '' }}
        onChange={() => undefined}
      />,
    )

    expect(screen.getByLabelText('Nota')).toHaveValue('0')
  })
})
