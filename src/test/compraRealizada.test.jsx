import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { agregarProductoAlCarrito, obtenerCarrito } from '../services/carrito'
import { confirmarPago } from '../services/compras'
import CompraRealizada from '../pages/compraRealizada'

// reemplaza el servicio de compras por uno falso para no llamar a webpay de verdad
vi.mock('../services/compras', () => ({
  confirmarPago: vi.fn(),
}))

// dibuja la pagina como si webpay hubiera vuelto con esa url
const dibujarConUrl = (url) => {
  render(
    <MemoryRouter initialEntries={[url]}>
      <CompraRealizada />
    </MemoryRouter>,
  )
}

// agrupa los tests de la pagina compraRealizada
describe('CompraRealizada', () => {
  // deja el carrito con un producto antes de cada test
  beforeEach(() => {
    localStorage.clear()
    agregarProductoAlCarrito({ id: 1, nombre: 'Producto de prueba', precio: 1000, imagen: '/Logo.png' })
  })

  it('muestra la compra aprobada y vacia el carrito', async () => {
    // webpay responde que el pago fue autorizado
    confirmarPago.mockResolvedValue({
      status: 'AUTHORIZED',
      response_code: 0,
      buy_order: 'ORD-123',
      amount: 1000,
      authorization_code: '1213',
      card_detail: { card_number: '6623' },
      transaction_date: '2026-11-30T10:00:00.000Z',
    })

    dibujarConUrl('/compraRealizada?token_ws=abc')

    // findByText espera a que termine la confirmacion
    expect(await screen.findByText(/Compra realizada con éxito/)).toBeInTheDocument()
    expect(obtenerCarrito().length).toBe(0)
  })

  it('muestra el rechazo del banco y mantiene el carrito', async () => {
    confirmarPago.mockResolvedValue({ status: 'FAILED', response_code: -1 })

    dibujarConUrl('/compraRealizada?token_ws=abc')

    expect(await screen.findByText(/rechazó el pago/)).toBeInTheDocument()
    expect(obtenerCarrito().length).toBe(1)
  })

  it('muestra que el usuario cancelo el pago', () => {
    dibujarConUrl('/compraRealizada?TBK_TOKEN=abc&TBK_ORDEN_COMPRA=ORD-1&TBK_ID_SESION=s1')
    expect(screen.getByText('Cancelaste el pago')).toBeInTheDocument()
  })

  it('muestra que se acabo el tiempo para pagar', () => {
    dibujarConUrl('/compraRealizada?TBK_ORDEN_COMPRA=ORD-1&TBK_ID_SESION=s1')
    expect(screen.getByText(/Se acabó el tiempo/)).toBeInTheDocument()
  })
})
