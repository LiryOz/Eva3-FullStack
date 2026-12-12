import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { agregarProductoAlCarrito, obtenerCarrito } from '../services/carrito'
import { obtenerLinkDePago } from '../services/compras'
import Carrito from '../pages/carrito'

// reemplaza el servicio de compras por uno falso para no llamar a webpay de verdad
vi.mock('../services/compras', () => ({
  obtenerLinkDePago: vi.fn(),
}))

// dibuja la pagina dentro de un router de prueba porque el header usa enlaces
const dibujarPagina = () => {
  render(
    <MemoryRouter>
      <Carrito />
    </MemoryRouter>,
  )
}

// agrupa los tests de las acciones del carrito: cantidades, entrega y pago
describe('Carrito (acciones)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    window.alert = vi.fn()
    // cada test parte con un producto de $1.000 en el carrito
    agregarProductoAlCarrito({ id: 1, nombre: 'Collar', precio: 1000, imagen: '/Logo.png' })
  })

  it('cambia la cantidad y recalcula el total', () => {
    dibujarPagina()

    // el campo de cantidad se busca por su aria-label
    const campoCantidad = screen.getByLabelText('Cantidad de Collar')
    fireEvent.change(campoCantidad, { target: { value: '3' } })

    // 3 x $1.000 = $3.000
    expect(obtenerCarrito()[0].cantidad).toBe(3)
    const filaTotal = screen.getByText('Total').closest('tr')
    expect(filaTotal).toHaveTextContent('$3.000')
  })

  it('no acepta cantidades menores a 1', () => {
    dibujarPagina()

    const campoCantidad = screen.getByLabelText('Cantidad de Collar')
    fireEvent.change(campoCantidad, { target: { value: '0' } })

    // la cantidad sigue siendo 1
    expect(obtenerCarrito()[0].cantidad).toBe(1)
  })

  it('pide la direccion solo si se elige envio a domicilio', async () => {
    dibujarPagina()

    // al principio no aparece el campo de direccion
    expect(screen.queryByLabelText('Dirección de envío')).not.toBeInTheDocument()

    // al elegir envio aparece
    await userEvent.selectOptions(screen.getByLabelText('Entrega'), 'envio')
    expect(screen.getByLabelText('Dirección de envío')).toBeInTheDocument()

    // al elegir retiro se vuelve a esconder
    await userEvent.selectOptions(screen.getByLabelText('Entrega'), 'retiro')
    expect(screen.queryByLabelText('Dirección de envío')).not.toBeInTheDocument()
  })

  it('pide el link de pago y avisa si webpay no responde', async () => {
    // el backend falso responde con error
    obtenerLinkDePago.mockRejectedValue(new Error('sin conexion'))
    dibujarPagina()

    // llena los datos de la compra
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText('Correo'), 'ana@correo.cl')
    await userEvent.type(screen.getByLabelText('Teléfono'), '912345678')
    await userEvent.selectOptions(screen.getByLabelText('Entrega'), 'retiro')
    await userEvent.click(screen.getByRole('button', { name: 'Pagar con Webpay' }))

    // se mandaron los productos del carrito
    expect(obtenerLinkDePago).toHaveBeenCalledWith(obtenerCarrito())
    expect(window.alert).toHaveBeenCalledWith('No se pudo conectar con Webpay, intenta de nuevo')
    // el boton vuelve a estar disponible para intentar otra vez
    expect(screen.getByRole('button', { name: 'Pagar con Webpay' })).toBeEnabled()
  })
})
