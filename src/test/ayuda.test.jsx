import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import Ayuda from '../pages/ayuda'
import Header from '../components/header'
import { guardarSesion } from '../services/api'
import { crearTokenDePrueba } from './tokenDePrueba'

// dibuja la pagina de ayuda dentro de un router de prueba
const dibujarAyuda = () => {
  render(
    <MemoryRouter>
      <Ayuda />
    </MemoryRouter>,
  )
}

// agrupa los tests del manual de usuario que se abre con el boton "?"
describe('Ayuda', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('el menu tiene un boton "?" que lleva a la ayuda', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    )

    const botonAyuda = screen.getByRole('link', { name: 'Ayuda' })
    expect(botonAyuda).toHaveTextContent('?')
    expect(botonAyuda).toHaveAttribute('href', '/ayuda')
  })

  it('sin sesion muestra primero el manual de clientes', () => {
    dibujarAyuda()

    expect(screen.getByRole('heading', { name: 'Manual de usuario' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clientes' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Pagar con Webpay')).toBeInTheDocument()
  })

  it('al cambiar de pestaña muestra el manual del vendedor', async () => {
    dibujarAyuda()

    await userEvent.click(screen.getByRole('button', { name: 'Vendedor' }))

    expect(screen.getByText('Agregar un producto')).toBeInTheDocument()
    // el manual de clientes ya no se ve
    expect(screen.queryByText('Pagar con Webpay')).not.toBeInTheDocument()
  })

  it('si entra el admin abre su manual y muestra su menu', () => {
    guardarSesion({ id: 1, nombre: 'Admin', rol: 'admin', token: crearTokenDePrueba(20) })

    dibujarAyuda()

    expect(screen.getByRole('button', { name: 'Administrador' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Crear un usuario')).toBeInTheDocument()
    // el menu de arriba es el del admin
    expect(screen.getByText('Inicio Admin')).toBeInTheDocument()
  })

  it('si entra el vendedor abre su manual y muestra su menu', () => {
    guardarSesion({ id: 2, nombre: 'Elva', rol: 'vendedor', token: crearTokenDePrueba(20) })

    dibujarAyuda()

    expect(screen.getByRole('button', { name: 'Vendedor' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Inicio Vendedor')).toBeInTheDocument()
  })
})
