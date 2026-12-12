import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarSesion, iniciarSesion } from '../services/api'
import IniciarSesion from '../pages/iniciarSesion'

// reemplaza el servicio api por uno falso para no llamar al backend
// cada test decide que responde iniciarSesion
vi.mock('../services/api', () => ({
  iniciarSesion: vi.fn(),
  guardarSesion: vi.fn(),
  mensajeCredencialesIncorrectas: 'Credenciales incorrectas',
  obtenerUsuarioActual: vi.fn(() => null),
  usarTokenUI: vi.fn(() => Promise.resolve()),
}))

// dibuja el login y las paginas a las que puede mandar al usuario
// en vez de las paginas reales se usan textos simples
const dibujarLogin = () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<IniciarSesion />} />
        <Route path="/admin" element={<p>Panel admin</p>} />
        <Route path="/vendedor" element={<p>Panel vendedor</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

// escribe el correo y la contraseña y hace clic en Ingresar
const ingresar = async (correo, contrasena) => {
  await userEvent.type(screen.getByLabelText('Correo electrónico'), correo)
  await userEvent.type(screen.getByLabelText('Contraseña'), contrasena)
  await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

// agrupa los tests del formulario de inicio de sesion
describe('IniciarSesion', () => {
  beforeEach(() => {
    // limpia lo que registraron las funciones falsas en el test anterior
    vi.clearAllMocks()
  })

  it('los campos tienen etiquetas asociadas y autocompletar', () => {
    dibujarLogin()

    // getByLabelText solo encuentra el campo si el label esta unido con htmlFor
    const campoCorreo = screen.getByLabelText('Correo electrónico')
    const campoContrasena = screen.getByLabelText('Contraseña')

    expect(campoCorreo).toHaveAttribute('autocomplete', 'username')
    expect(campoContrasena).toHaveAttribute('type', 'password')
  })

  it('el admin entra y va a su panel', async () => {
    // el backend falso responde que es un admin
    iniciarSesion.mockResolvedValue({ id: 1, rol: 'admin', token: 'abc' })
    dibujarLogin()

    // el correo tiene mayusculas y espacios para revisar que se limpien
    await ingresar('  ADMIN@liry.cl ', 'clave')

    expect(iniciarSesion).toHaveBeenCalledWith('admin@liry.cl', 'clave')
    expect(guardarSesion).toHaveBeenCalled()
    // findByText espera a que cambie la pagina
    expect(await screen.findByText('Panel admin')).toBeInTheDocument()
  })

  it('el vendedor entra y va a su pagina', async () => {
    iniciarSesion.mockResolvedValue({ id: 2, rol: 'vendedor', token: 'abc' })
    dibujarLogin()

    await ingresar('vendedor1@liry.cl', 'clave')

    expect(await screen.findByText('Panel vendedor')).toBeInTheDocument()
  })

  it('muestra un error si las credenciales son incorrectas', async () => {
    // el backend falso responde que los datos estan mal (401)
    iniciarSesion.mockRejectedValue(new Error('Credenciales incorrectas'))
    dibujarLogin()

    await ingresar('admin@liry.cl', 'clave-mala')

    expect(await screen.findByText(/Credenciales incorrectas/)).toBeInTheDocument()
    expect(guardarSesion).not.toHaveBeenCalled()
  })

  it('muestra otro aviso si el servidor no responde', async () => {
    // asi falla fetch cuando el backend esta apagado
    iniciarSesion.mockRejectedValue(new TypeError('Failed to fetch'))
    dibujarLogin()

    await ingresar('admin@liry.cl', 'clave')

    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument()
    expect(screen.queryByText(/Credenciales incorrectas/)).not.toBeInTheDocument()
  })

  it('el boton Usar rellena el formulario con la cuenta de prueba', async () => {
    iniciarSesion.mockResolvedValue({ id: 2, rol: 'vendedor', token: 'abc' })
    dibujarLogin()

    await userEvent.click(screen.getByRole('button', { name: 'Usar Vendedor' }))

    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('vendedor1@liry.cl')
    expect(screen.getByLabelText('Contraseña')).toHaveValue('mxXKNfKpHLHf6He5T1EF')

    // con los datos ya escritos se puede entrar directo
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(iniciarSesion).toHaveBeenCalledWith('vendedor1@liry.cl', 'mxXKNfKpHLHf6He5T1EF')
    expect(await screen.findByText('Panel vendedor')).toBeInTheDocument()
  })

  it('no deja entrar a la cuenta de servicio de la ui', async () => {
    // la cuenta de la ui existe en el backend pero no puede entrar al login
    iniciarSesion.mockResolvedValue({ id: 5, rol: 'ui', token: 'abc' })
    dibujarLogin()

    await ingresar('ui@liry.cl', 'clave')

    expect(await screen.findByText(/Credenciales incorrectas/)).toBeInTheDocument()
    expect(guardarSesion).not.toHaveBeenCalled()
  })
})
