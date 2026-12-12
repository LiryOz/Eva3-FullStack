import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { eliminarHoraAgendada, obtenerHorasAgendadas } from '../services/horaAgendada'
import GestionarCitas from '../pages/Admin/gestionarCitas'

// reemplaza el servicio de citas por uno falso para no llamar al backend
vi.mock('../services/horaAgendada', () => ({
  obtenerHorasAgendadas: vi.fn(),
  eliminarHoraAgendada: vi.fn(),
}))

// una cita de ejemplo como la que devuelve el backend
const citaDePrueba = {
  id: 7,
  fechaCita: '2030-05-10',
  nombreDueño: 'Ana Pérez',
  nombrePaciente: 'Michi',
  especiePaciente: 'Gato',
  motivo: 'Control',
}

// dibuja la pagina dentro de un router de prueba porque el header usa enlaces
const dibujarPagina = () => {
  render(
    <MemoryRouter>
      <GestionarCitas />
    </MemoryRouter>,
  )
}

// agrupa los tests de la pagina del admin que lista y elimina citas
describe('GestionarCitas', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.alert = vi.fn()
    window.confirm = vi.fn(() => true)
  })

  it('muestra un mensaje si no hay citas', async () => {
    obtenerHorasAgendadas.mockResolvedValue([])
    dibujarPagina()

    expect(await screen.findByText('No hay citas agendadas')).toBeInTheDocument()
  })

  it('muestra las citas que vienen del backend', async () => {
    obtenerHorasAgendadas.mockResolvedValue([citaDePrueba])
    dibujarPagina()

    expect(await screen.findByText('Ana Pérez')).toBeInTheDocument()
    expect(screen.getByText('Michi')).toBeInTheDocument()
    expect(screen.getByText('Control')).toBeInTheDocument()
  })

  it('avisa si no se pudieron cargar las citas', async () => {
    obtenerHorasAgendadas.mockRejectedValue(new Error('sin permiso'))
    dibujarPagina()

    await vi.waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('No se pudieron cargar las citas')
    })
  })

  it('elimina la cita y la quita de la tabla', async () => {
    obtenerHorasAgendadas.mockResolvedValue([citaDePrueba])
    eliminarHoraAgendada.mockResolvedValue()
    dibujarPagina()
    await screen.findByText('Ana Pérez')

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar cita' }))

    expect(eliminarHoraAgendada).toHaveBeenCalledWith(7)
    // como era la unica cita, la tabla queda vacia
    expect(await screen.findByText('No hay citas agendadas')).toBeInTheDocument()
  })

  it('no elimina si el usuario cancela la confirmacion', async () => {
    obtenerHorasAgendadas.mockResolvedValue([citaDePrueba])
    window.confirm = vi.fn(() => false)
    dibujarPagina()
    await screen.findByText('Ana Pérez')

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar cita' }))

    expect(eliminarHoraAgendada).not.toHaveBeenCalled()
  })

  it('avisa si no se pudo eliminar la cita', async () => {
    obtenerHorasAgendadas.mockResolvedValue([citaDePrueba])
    eliminarHoraAgendada.mockRejectedValue(new Error('error del servidor'))
    dibujarPagina()
    await screen.findByText('Ana Pérez')

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar cita' }))

    expect(window.alert).toHaveBeenCalledWith('No se pudo eliminar la cita')
    // la cita sigue en la tabla
    expect(screen.getByText('Ana Pérez')).toBeInTheDocument()
  })
})
