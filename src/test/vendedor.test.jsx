import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { agregarProducto, cargarProductos, editarProducto, eliminarProducto } from '../services/productos'
import Vendedor from '../pages/Admin/Vendedor/vendedor'

// reemplaza el servicio de productos por uno falso para no llamar al backend
// obtenerProductos siempre devuelve estos dos productos de prueba
vi.mock('../services/productos', () => ({
  cargarProductos: vi.fn(),
  obtenerProductos: vi.fn(() => [
    { id: 1, nombre: 'Cama para gatos', descripcion: 'Talla M', precio: 15000, imagen: '/Logo.png' },
    { id: 2, nombre: 'Snack de atun', descripcion: '50 unidades', precio: 9500, imagen: '/Logo.png' },
  ]),
  agregarProducto: vi.fn(),
  editarProducto: vi.fn(),
  eliminarProducto: vi.fn(),
}))

// dibuja la pagina y espera a que aparezca la tabla con los productos
const dibujarPagina = async () => {
  render(
    <MemoryRouter>
      <Vendedor />
    </MemoryRouter>,
  )
  // findByText espera a que termine de cargar
  await screen.findByText('Cama para gatos')
}

// agrupa los tests del CRUD de productos del vendedor
describe('Vendedor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // por defecto todas las llamadas al backend salen bien
    cargarProductos.mockResolvedValue()
    agregarProducto.mockResolvedValue()
    editarProducto.mockResolvedValue()
    eliminarProducto.mockResolvedValue()
    // cambia alert y confirm por funciones falsas para que no aparezcan ventanas
    window.alert = vi.fn()
    window.confirm = vi.fn(() => true)
  })

  it('muestra la lista de productos', async () => {
    await dibujarPagina()

    expect(screen.getByText('Snack de atun')).toBeInTheDocument()
    // el precio se muestra con punto de miles
    expect(screen.getByText('$15.000')).toBeInTheDocument()
  })

  it('avisa si no se pudieron cargar los productos', async () => {
    cargarProductos.mockRejectedValue(new Error('sin conexion'))
    render(
      <MemoryRouter>
        <Vendedor />
      </MemoryRouter>,
    )

    // espera a que aparezca el aviso
    await vi.waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('No se pudieron cargar los productos')
    })
  })

  it('crea un producto nuevo y manda el precio como numero', async () => {
    await dibujarPagina()

    // abre el formulario y lo llena
    await userEvent.click(screen.getByRole('button', { name: 'Agregar producto' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Collar')
    await userEvent.type(screen.getByLabelText('Descripción'), 'Collar rojo')
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '4990')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    // como no se escribio imagen se usa el logo
    expect(agregarProducto).toHaveBeenCalledWith({
      nombre: 'Collar',
      descripcion: 'Collar rojo',
      precio: 4990,
      imagen: '/Logo.png',
    })
    expect(window.alert).toHaveBeenCalledWith('Producto agregado con éxito.')
  })

  it('avisa si no se pudo guardar el producto', async () => {
    agregarProducto.mockRejectedValue(new Error('error del servidor'))
    await dibujarPagina()

    await userEvent.click(screen.getByRole('button', { name: 'Agregar producto' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Collar')
    await userEvent.type(screen.getByLabelText('Descripción'), 'Collar rojo')
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '4990')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(window.alert).toHaveBeenCalledWith('No se pudo guardar el producto.')
  })

  it('el boton cancelar esconde el formulario', async () => {
    await dibujarPagina()

    await userEvent.click(screen.getByRole('button', { name: 'Agregar producto' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument()
  })

  it('edita un producto con sus datos ya cargados en el formulario', async () => {
    await dibujarPagina()

    // hace clic en el primer boton Editar (el del producto con id 1)
    const botonesEditar = screen.getAllByRole('button', { name: 'Editar' })
    await userEvent.click(botonesEditar[0])

    // el formulario aparece con el precio del producto
    const campoPrecio = screen.getByLabelText('Precio (CLP)')
    expect(campoPrecio).toHaveValue(15000)

    // cambia el precio y guarda
    await userEvent.clear(campoPrecio)
    await userEvent.type(campoPrecio, '12000')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    // el primer dato es el id y el segundo el producto con el precio nuevo
    expect(editarProducto).toHaveBeenCalledWith(1, {
      nombre: 'Cama para gatos',
      descripcion: 'Talla M',
      precio: 12000,
      imagen: '/Logo.png',
    })
  })

  it('no elimina si el usuario cancela la confirmacion', async () => {
    // el usuario aprieta "Cancelar" en la ventana de confirmacion
    window.confirm = vi.fn(() => false)
    await dibujarPagina()

    const botonesEliminar = screen.getAllByRole('button', { name: 'Eliminar' })
    await userEvent.click(botonesEliminar[0])

    expect(eliminarProducto).not.toHaveBeenCalled()
  })

  it('elimina el producto si el usuario confirma', async () => {
    await dibujarPagina()

    // hace clic en el segundo boton Eliminar (el del producto con id 2)
    const botonesEliminar = screen.getAllByRole('button', { name: 'Eliminar' })
    await userEvent.click(botonesEliminar[1])

    expect(eliminarProducto).toHaveBeenCalledWith(2)
    expect(window.alert).toHaveBeenCalledWith('Producto eliminado.')
  })

  it('avisa si no se pudo eliminar el producto', async () => {
    eliminarProducto.mockRejectedValue(new Error('error del servidor'))
    await dibujarPagina()

    const botonesEliminar = screen.getAllByRole('button', { name: 'Eliminar' })
    await userEvent.click(botonesEliminar[0])

    expect(window.alert).toHaveBeenCalledWith('No se pudo eliminar el producto.')
  })
})
