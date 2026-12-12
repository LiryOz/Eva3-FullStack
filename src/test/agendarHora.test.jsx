import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarHoraAgendada } from '../services/horaAgendada'
import AgendarHora from '../pages/agendarHora'

// reemplaza el servicio de citas por uno falso para no llamar al backend
vi.mock('../services/horaAgendada', () => ({
  guardarHoraAgendada: vi.fn(),
}))

// dibuja la pagina dentro de un router de prueba porque el header usa enlaces
const dibujarPagina = () => {
  render(
    <MemoryRouter>
      <AgendarHora />
    </MemoryRouter>,
  )
}

// llena el formulario como lo haria una persona
// getByLabelText busca el campo por el texto de su <label>
const llenarFormulario = async (nombreTutor) => {
  await userEvent.type(screen.getByLabelText('Nombre completo'), nombreTutor)
  await userEvent.type(screen.getByLabelText('Nombre del paciente'), 'Michi')
  await userEvent.selectOptions(screen.getByLabelText('Especie del paciente'), 'Gato')
  // el campo de fecha se cambia de una vez porque no se escribe letra por letra
  fireEvent.change(screen.getByLabelText('Fecha de la cita'), { target: { value: '2030-05-10' } })
}

// hace clic en el boton para enviar el formulario
const enviarFormulario = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Solicitar hora' }))
}

// agrupa los tests del formulario para agendar hora
describe('AgendarHora', () => {
  beforeEach(() => {
    // limpia lo que registraron las funciones falsas en el test anterior
    vi.clearAllMocks()
    // cambia el alert por una funcion falsa para que no aparezca la ventana
    window.alert = vi.fn()
  })

  it('no deja elegir una fecha anterior a hoy', () => {
    dibujarPagina()

    // arma la fecha de hoy con el formato año-mes-dia
    const hoy = new Date()
    const anio = hoy.getFullYear()
    const mes = String(hoy.getMonth() + 1).padStart(2, '0')
    const dia = String(hoy.getDate()).padStart(2, '0')
    const fechaDeHoy = `${anio}-${mes}-${dia}`

    // el atributo min del calendario tiene que ser hoy
    expect(screen.getByLabelText('Fecha de la cita')).toHaveAttribute('min', fechaDeHoy)
  })

  it('los campos obligatorios estan marcados como required', () => {
    dibujarPagina()

    expect(screen.getByLabelText('Nombre completo')).toBeRequired()
    expect(screen.getByLabelText('Nombre del paciente')).toBeRequired()
    expect(screen.getByLabelText('Especie del paciente')).toBeRequired()
    expect(screen.getByLabelText('Fecha de la cita')).toBeRequired()
    // el motivo es opcional
    expect(screen.getByLabelText(/Motivo de la consulta/)).not.toBeRequired()
  })

  it('envia la cita al backend y pone un motivo por defecto', async () => {
    // el backend falso responde que guardo la cita
    guardarHoraAgendada.mockResolvedValue({ id: 1 })
    dibujarPagina()

    // el nombre tiene espacios de mas para revisar que se quiten
    await llenarFormulario('  Ana Pérez  ')
    await enviarFormulario()

    // revisa los datos exactos que se mandaron al backend
    expect(guardarHoraAgendada).toHaveBeenCalledWith({
      nombreDueño: 'Ana Pérez',
      nombrePaciente: 'Michi',
      especiePaciente: 'Gato',
      fechaCita: '2030-05-10',
      motivo: 'Sin motivo especificado',
    })
    expect(window.alert).toHaveBeenCalledWith('La hora se ha guardado con éxito.')
  })

  it('no envia la cita si el nombre son solo espacios', async () => {
    dibujarPagina()

    // required acepta espacios, pero la validacion en JS los detecta con trim()
    await llenarFormulario('   ')
    await enviarFormulario()

    expect(guardarHoraAgendada).not.toHaveBeenCalled()
    expect(window.alert).toHaveBeenCalledWith('Debes completar los datos del tutor, de la mascota y la fecha de la cita.')
  })

  it('avisa si el backend no pudo guardar la cita', async () => {
    // el backend falso responde con error
    guardarHoraAgendada.mockRejectedValue(new Error('error del servidor'))
    dibujarPagina()

    await llenarFormulario('Ana')
    await enviarFormulario()

    expect(window.alert).toHaveBeenCalledWith('No se pudo guardar la hora, intenta nuevamente.')
  })
})
