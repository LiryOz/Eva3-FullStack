import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { guardarProductos } from '../services/productos'
import Inicio from '../pages/inicio'

// dibuja la pagina dentro de un router de prueba porque usa enlaces
const dibujarPagina = () => {
  render(
    <MemoryRouter>
      <Inicio />
    </MemoryRouter>,
  )
}

// agrupa los tests de la pagina de inicio
describe('Inicio', () => {
  beforeEach(() => {
    localStorage.clear()
    // guarda 4 productos de prueba porque los reales vienen del backend
    guardarProductos([
      { id: 1, nombre: 'Producto uno', descripcion: 'a', precio: 1000, imagen: '/Logo.png' },
      { id: 2, nombre: 'Producto dos', descripcion: 'b', precio: 2000, imagen: '/Logo.png' },
      { id: 3, nombre: 'Producto tres', descripcion: 'c', precio: 3000, imagen: '/Logo.png' },
      { id: 4, nombre: 'Producto cuatro', descripcion: 'd', precio: 4000, imagen: '/Logo.png' },
    ])
  })

  it('muestra las tres tarjetas de servicios', () => {
    dibujarPagina()

    expect(screen.getByText('Agendar Hora')).toBeInTheDocument()
    expect(screen.getByText('Especialidades')).toBeInTheDocument()
    expect(screen.getByText('Hospitalización')).toBeInTheDocument()
  })

  it('muestra solo los tres primeros productos como destacados', () => {
    dibujarPagina()

    expect(screen.getByText('Productos Destacados')).toBeInTheDocument()
    expect(screen.getByText('Producto uno')).toBeInTheDocument()
    expect(screen.getByText('Producto tres')).toBeInTheDocument()
    // el cuarto producto no aparece
    expect(screen.queryByText('Producto cuatro')).not.toBeInTheDocument()
  })
})
