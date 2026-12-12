import { beforeEach, describe, expect, it, vi } from 'vitest'
import { eliminarConToken, enviarConToken, obtenerConToken } from '../services/api'
import { confirmarPago, obtenerLinkDePago } from '../services/compras'
import { eliminarHoraAgendada, guardarHoraAgendada, obtenerHorasAgendadas } from '../services/horaAgendada'
import { agregarProducto, editarProducto, eliminarProducto, obtenerProductos } from '../services/productos'
import {
  crearUsuario,
  editarUsuario,
  eliminarUsuario,
  obtenerUsuarios,
  obtenerUsuariosGuardados,
} from '../services/usuarios'

// reemplaza las funciones que hablan con el backend por unas falsas
// asi se puede revisar a que ruta llama cada servicio y con que datos
vi.mock('../services/api', () => ({
  obtenerConToken: vi.fn(),
  enviarConToken: vi.fn(),
  eliminarConToken: vi.fn(),
}))

// agrupa los tests de los servicios que llaman al backend
describe('servicios del backend', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  // --- productos ---

  it('agregarProducto hace un POST y despues vuelve a cargar la lista', async () => {
    const producto = { nombre: 'Collar', descripcion: 'Rojo', precio: 4990, imagen: '/Logo.png' }
    // la lista que devuelve el backend despues de agregar
    obtenerConToken.mockResolvedValue([{ id: 1, ...producto }])

    await agregarProducto(producto)

    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/productos', producto)
    expect(obtenerConToken).toHaveBeenCalledWith('/api/v1/productos')
    // la lista nueva queda guardada para la tienda
    expect(obtenerProductos()[0].nombre).toBe('Collar')
  })

  it('editarProducto hace un PUT con el id en la ruta', async () => {
    const producto = { nombre: 'Collar', descripcion: 'Azul', precio: 5990, imagen: '/Logo.png' }
    obtenerConToken.mockResolvedValue([])

    await editarProducto(3, producto)

    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/productos/3', producto, 'PUT')
  })

  it('eliminarProducto hace un DELETE con el id en la ruta', async () => {
    obtenerConToken.mockResolvedValue([])

    await eliminarProducto(3)

    expect(eliminarConToken).toHaveBeenCalledWith('/api/v1/productos/3')
  })

  it('obtenerProductos devuelve una lista vacia si no hay nada guardado', () => {
    expect(obtenerProductos()).toEqual([])
  })

  // --- citas ---

  it('los servicios de citas llaman a las rutas correctas', async () => {
    const cita = { nombreDueño: 'Ana', nombrePaciente: 'Michi' }

    await obtenerHorasAgendadas()
    await guardarHoraAgendada(cita)
    await eliminarHoraAgendada(7)

    expect(obtenerConToken).toHaveBeenCalledWith('/api/v1/citas')
    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/citas', cita)
    expect(eliminarConToken).toHaveBeenCalledWith('/api/v1/citas/7')
  })

  // --- usuarios ---

  it('obtenerUsuarios llama a la ruta de usuarios y guarda la lista en el localstorage', async () => {
    obtenerConToken.mockResolvedValue([{ id: 1, nombre: 'Ana' }])

    const lista = await obtenerUsuarios()

    expect(obtenerConToken).toHaveBeenCalledWith('/api/v1/usuarios')
    expect(lista[0].nombre).toBe('Ana')
    // la misma lista queda guardada en el navegador
    expect(obtenerUsuariosGuardados()[0].nombre).toBe('Ana')
  })

  it('obtenerUsuariosGuardados devuelve una lista vacia si no hay nada guardado', () => {
    expect(obtenerUsuariosGuardados()).toEqual([])
  })

  it('crearUsuario hace un POST y devuelve la lista nueva', async () => {
    const usuario = { nombre: 'Ana', correo: 'ana@liry.cl', password: '1234', rol: 'vendedor', estado: 'Activo' }
    obtenerConToken.mockResolvedValue([{ id: 6, ...usuario }])

    const lista = await crearUsuario(usuario)

    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/usuarios', usuario)
    expect(lista[0].id).toBe(6)
  })

  it('editarUsuario hace un PUT con el id en la ruta', async () => {
    const usuario = { nombre: 'Ana', correo: 'ana@liry.cl', password: '', rol: 'admin', estado: 'Inactivo' }
    obtenerConToken.mockResolvedValue([])

    await editarUsuario(6, usuario)

    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/usuarios/6', usuario, 'PUT')
  })

  it('eliminarUsuario hace un DELETE y vuelve a pedir la lista', async () => {
    obtenerConToken.mockResolvedValue([])

    await eliminarUsuario(6)

    expect(eliminarConToken).toHaveBeenCalledWith('/api/v1/usuarios/6')
    expect(obtenerConToken).toHaveBeenCalledWith('/api/v1/usuarios')
  })

  // --- compras ---

  it('obtenerLinkDePago manda solo el id y la cantidad de cada producto', async () => {
    const carrito = [{ id: 1, nombre: 'Collar', precio: 1000, imagen: '/Logo.png', cantidad: 2 }]

    await obtenerLinkDePago(carrito)

    // toma la ruta y los datos con los que se llamo a enviarConToken
    const ruta = enviarConToken.mock.calls[0][0]
    const datos = enviarConToken.mock.calls[0][1]

    expect(ruta).toBe('/api/v1/compras/generar-link-pago')
    // el precio no se manda: el backend lo calcula con sus propios precios
    expect(datos.productos).toEqual([{ id: 1, cantidad: 2 }])
    // webpay acepta ordenes de compra de maximo 26 caracteres
    expect(datos.ordenDeCompra.length).toBeLessThanOrEqual(26)
    expect(datos.urlRetorno).toContain('/compraRealizada')
  })

  it('confirmarPago manda el token que devolvio webpay', async () => {
    await confirmarPago('abc123')

    expect(enviarConToken).toHaveBeenCalledWith('/api/v1/compras/confirmar-pago', { tokenWebpay: 'abc123' })
  })
})
