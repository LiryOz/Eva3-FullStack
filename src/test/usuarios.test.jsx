import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerUsuarioActual } from '../services/api'
import {
  crearUsuario,
  editarUsuario,
  eliminarUsuario,
  obtenerUsuarios,
  obtenerUsuariosGuardados,
} from '../services/usuarios'
import Usuarios from '../pages/Admin/usuarios'

// reemplaza los servicios por unos falsos para no llamar al backend
vi.mock('../services/usuarios', () => ({
  obtenerUsuarios: vi.fn(),
  obtenerUsuariosGuardados: vi.fn(),
  crearUsuario: vi.fn(),
  editarUsuario: vi.fn(),
  eliminarUsuario: vi.fn(),
}))

// el admin que inicio sesion (se usa para no dejar que se elimine a si mismo)
vi.mock('../services/api', () => ({
  obtenerUsuarioActual: vi.fn(),
}))

// usuarios de ejemplo como los que devuelve el backend
const usuariosDePrueba = [
  { id: 1, nombre: 'Admin Principal', apellido: '', correo: 'admin@liry.cl', rol: 'admin', estado: 'Activo' },
  { id: 2, nombre: 'Elva', apellido: 'Lazo', correo: 'vendedor1@liry.cl', rol: 'vendedor', estado: 'Inactivo' },
]

// dibuja la pagina y espera a que aparezca la tabla
const dibujarPagina = async () => {
  render(
    <MemoryRouter>
      <Usuarios />
    </MemoryRouter>,
  )
  await screen.findByText('Admin Principal')
}

// devuelve el boton Eliminar o Editar de la fila numero "fila" (0 es la primera)
const botonDeFila = (texto, fila) => screen.getAllByRole('button', { name: texto })[fila]

// agrupa los tests de la pagina de usuarios del administrador
describe('Usuarios', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    obtenerUsuarios.mockResolvedValue(usuariosDePrueba)
    obtenerUsuariosGuardados.mockReturnValue([])
    obtenerUsuarioActual.mockReturnValue({ id: 1, rol: 'admin' })
    window.alert = vi.fn()
    window.confirm = vi.fn(() => true)
  })

  // --- listado ---

  it('muestra los usuarios con su nombre completo y su correo', async () => {
    await dibujarPagina()

    // el nombre y el apellido se muestran juntos
    expect(screen.getByText('Elva Lazo')).toBeInTheDocument()
    expect(screen.getByText('vendedor1@liry.cl')).toBeInTheDocument()
  })

  it('muestra la etiqueta del rol y del estado con su color', async () => {
    await dibujarPagina()

    // rojo para admin, azul para vendedor, verde si esta activo y gris si no
    expect(screen.getByText('Admin')).toHaveClass('bg-danger')
    expect(screen.getByText('Vendedor')).toHaveClass('bg-primary')
    expect(screen.getByText('Activo')).toHaveClass('bg-success')
    expect(screen.getByText('Inactivo')).toHaveClass('bg-secondary')
  })

  it('si el backend falla avisa y muestra la lista guardada en el localstorage', async () => {
    obtenerUsuarios.mockRejectedValue(new Error('sin conexion'))
    obtenerUsuariosGuardados.mockReturnValue([usuariosDePrueba[1]])

    render(
      <MemoryRouter>
        <Usuarios />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Elva Lazo')).toBeInTheDocument()
    expect(window.alert).toHaveBeenCalledWith('No se pudieron cargar los usuarios')
  })

  // --- crear ---

  it('crea un usuario con los datos del formulario', async () => {
    const usuarioNuevo = { id: 3, nombre: 'Ana', apellido: 'Rojas', correo: 'ana@liry.cl', rol: 'admin', estado: 'Activo' }
    crearUsuario.mockResolvedValue([...usuariosDePrueba, usuarioNuevo])
    await dibujarPagina()

    // abre el formulario y lo completa
    await userEvent.click(screen.getByRole('button', { name: '+ Crear usuario' }))
    expect(screen.getByText('Nuevo usuario')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText(/Apellido/), 'Rojas')
    // el correo se manda en minusculas
    await userEvent.type(screen.getByLabelText('Correo'), 'ANA@liry.cl')
    await userEvent.type(screen.getByLabelText('Contraseña'), '1234')
    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(crearUsuario).toHaveBeenCalledWith({
      nombre: 'Ana',
      apellido: 'Rojas',
      correo: 'ana@liry.cl',
      password: '1234',
      rol: 'admin',
      estado: 'Activo',
    })
    expect(window.alert).toHaveBeenCalledWith('Usuario creado con éxito.')
    // la tabla muestra el usuario nuevo y el formulario se cierra
    expect(screen.getByText('Ana Rojas')).toBeInTheDocument()
    expect(screen.queryByText('Nuevo usuario')).not.toBeInTheDocument()
  })

  it('muestra el mensaje del backend si no se pudo crear', async () => {
    crearUsuario.mockRejectedValue(new Error('Ya existe un usuario con ese correo'))
    await dibujarPagina()

    await userEvent.click(screen.getByRole('button', { name: '+ Crear usuario' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText('Correo'), 'admin@liry.cl')
    await userEvent.type(screen.getByLabelText('Contraseña'), '1234')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(window.alert).toHaveBeenCalledWith('No se pudo guardar el usuario: Ya existe un usuario con ese correo')
    // el formulario sigue abierto para corregir el dato
    expect(screen.getByText('Nuevo usuario')).toBeInTheDocument()
  })

  // --- editar ---

  it('edita un usuario y deja la contraseña vacia si no se cambia', async () => {
    editarUsuario.mockResolvedValue(usuariosDePrueba)
    await dibujarPagina()

    // abre el formulario con los datos de Elva
    await userEvent.click(botonDeFila('Editar', 1))
    expect(screen.getByText('Editar usuario')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo')).toHaveValue('vendedor1@liry.cl')
    // al editar la contraseña no es obligatoria
    expect(screen.getByLabelText('Contraseña')).not.toBeRequired()

    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Activo')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(editarUsuario).toHaveBeenCalledWith(2, {
      nombre: 'Elva',
      apellido: 'Lazo',
      correo: 'vendedor1@liry.cl',
      password: '',
      rol: 'vendedor',
      estado: 'Activo',
    })
    expect(window.alert).toHaveBeenCalledWith('Usuario editado con éxito.')
  })

  it('cancelar cierra el formulario sin guardar', async () => {
    await dibujarPagina()

    await userEvent.click(botonDeFila('Editar', 0))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByText('Editar usuario')).not.toBeInTheDocument()
    expect(editarUsuario).not.toHaveBeenCalled()
  })

  // --- eliminar ---

  it('elimina un usuario despues de confirmar', async () => {
    eliminarUsuario.mockResolvedValue([usuariosDePrueba[0]])
    await dibujarPagina()

    await userEvent.click(botonDeFila('Eliminar', 1))

    // la pregunta incluye el nombre del usuario
    expect(window.confirm).toHaveBeenCalledWith('¿Estás seguro de eliminar al usuario Elva?')
    expect(eliminarUsuario).toHaveBeenCalledWith(2)
    expect(window.alert).toHaveBeenCalledWith('Usuario eliminado.')
    // Elva ya no aparece en la tabla
    expect(screen.queryByText('Elva Lazo')).not.toBeInTheDocument()
  })

  it('no elimina si se cancela la confirmacion', async () => {
    window.confirm = vi.fn(() => false)
    await dibujarPagina()

    await userEvent.click(botonDeFila('Eliminar', 1))

    expect(eliminarUsuario).not.toHaveBeenCalled()
  })

  it('avisa si no se pudo eliminar', async () => {
    eliminarUsuario.mockRejectedValue(new Error('Usuario no encontrado'))
    await dibujarPagina()

    await userEvent.click(botonDeFila('Eliminar', 1))

    expect(window.alert).toHaveBeenCalledWith('No se pudo eliminar el usuario: Usuario no encontrado')
  })

  it('el admin no puede eliminar su propia cuenta', async () => {
    await dibujarPagina()

    // el admin con id 1 es el de la primera fila
    expect(botonDeFila('Eliminar', 0)).toBeDisabled()
    expect(botonDeFila('Eliminar', 1)).toBeEnabled()
  })
})
