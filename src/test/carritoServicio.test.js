import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  agregarProductoAlCarrito,
  cambiarCantidadCarrito,
  obtenerCarrito,
  quitarProductoDelCarrito,
  vaciarCarrito,
} from '../services/carrito'

// producto de ejemplo para los tests
const collar = { id: 1, nombre: 'Collar', precio: 1000, imagen: '/Logo.png' }
const cama = { id: 2, nombre: 'Cama', precio: 5000, imagen: '/Logo.png' }

// agrupa los tests de las funciones del carrito (sin pantalla)
describe('servicio carrito', () => {
  beforeEach(() => {
    // cada test parte con el carrito vacio
    localStorage.clear()
  })

  it('el carrito parte vacio', () => {
    expect(obtenerCarrito()).toEqual([])
  })

  it('agrega un producto con cantidad 1', () => {
    agregarProductoAlCarrito(collar)

    const carrito = obtenerCarrito()
    expect(carrito.length).toBe(1)
    expect(carrito[0].cantidad).toBe(1)
  })

  it('si el producto ya estaba le suma una unidad', () => {
    agregarProductoAlCarrito(collar)
    agregarProductoAlCarrito(collar)

    const carrito = obtenerCarrito()
    expect(carrito.length).toBe(1)
    expect(carrito[0].cantidad).toBe(2)
  })

  it('cambia la cantidad de un producto', () => {
    agregarProductoAlCarrito(collar)
    agregarProductoAlCarrito(cama)

    cambiarCantidadCarrito(2, 5)

    // solo cambia la cama, el collar sigue igual
    const carrito = obtenerCarrito()
    expect(carrito[0].cantidad).toBe(1)
    expect(carrito[1].cantidad).toBe(5)
  })

  it('quita solo el producto indicado', () => {
    agregarProductoAlCarrito(collar)
    agregarProductoAlCarrito(cama)

    quitarProductoDelCarrito(1)

    const carrito = obtenerCarrito()
    expect(carrito.length).toBe(1)
    expect(carrito[0].nombre).toBe('Cama')
  })

  it('vacia el carrito', () => {
    agregarProductoAlCarrito(collar)

    vaciarCarrito()

    expect(obtenerCarrito()).toEqual([])
  })

  it('avisa con un evento cada vez que el carrito cambia', () => {
    // funcion falsa que escucha el evento que usa el header
    const escuchador = vi.fn()
    window.addEventListener('carritoActualizado', escuchador)

    agregarProductoAlCarrito(collar)

    expect(escuchador).toHaveBeenCalled()
    window.removeEventListener('carritoActualizado', escuchador)
  })
})
