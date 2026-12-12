import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerHorasAgendadas } from '../services/horaAgendada'
import { obtenerUsuarios } from '../services/usuarios'
import Admin from '../pages/Admin/admin'

// reemplaza los servicios por unos falsos para no llamar al backend
vi.mock('../services/usuarios', () => ({
  obtenerUsuarios: vi.fn(),
}))
vi.mock('../services/horaAgendada', () => ({
  obtenerHorasAgendadas: vi.fn(),
}))

// dibuja la pagina dentro de un router de prueba porque el header usa enlaces
const dibujarPagina = () => {
  render(
    <MemoryRouter>
      <Admin />
    </MemoryRouter>,
  )
}

// agrupa los tests del panel principal del administrador
describe('Admin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra cuantos usuarios y cuantas citas hay', async () => {
    // el backend falso devuelve 3 usuarios y 2 citas
    obtenerUsuarios.mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }])
    obtenerHorasAgendadas.mockResolvedValue([{ id: 1 }, { id: 2 }])
    dibujarPagina()

    // busca la fila de cada registro y revisa su total
    const filaUsuarios = (await screen.findByText('Usuarios')).closest('tr')
    const filaHoras = screen.getByText('Horas agendadas').closest('tr')

    expect(filaUsuarios).toHaveTextContent('3')
    expect(filaHoras).toHaveTextContent('2')
  })

  it('muestra 0 si el backend responde con error', async () => {
    obtenerUsuarios.mockRejectedValue(new Error('sin permiso'))
    obtenerHorasAgendadas.mockRejectedValue(new Error('sin permiso'))
    dibujarPagina()

    const filaUsuarios = (await screen.findByText('Usuarios')).closest('tr')
    const filaHoras = screen.getByText('Horas agendadas').closest('tr')

    expect(filaUsuarios).toHaveTextContent('0')
    expect(filaHoras).toHaveTextContent('0')
  })
})
