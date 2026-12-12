import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import RutaProtegida from '../components/rutaProtegida'
import { guardarSesion } from '../services/api'
import { crearTokenDePrueba } from './tokenDePrueba'

// Dibuja una app de prueba que parte en la direccion indicada.
// En vez de las paginas reales se usan textos simples,
// asi el test solo revisa a que pagina termina llegando el usuario.
const dibujarApp = (direccion) => {
  render(
    <MemoryRouter initialEntries={[direccion]}>
      <Routes>
        <Route path="/" element={<p>Pagina inicio</p>} />
        <Route path="/login" element={<p>Pagina login</p>} />
        <Route
          path="/admin"
          element={
            <RutaProtegida roles={['admin']}>
              <p>Pagina admin</p>
            </RutaProtegida>
          }
        />
        <Route
          path="/vendedor"
          element={
            <RutaProtegida roles={['vendedor']}>
              <p>Pagina vendedor</p>
            </RutaProtegida>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

// agrupa los tests de las rutas protegidas por rol
describe('RutaProtegida', () => {
  // cada test parte sin sesion
  beforeEach(() => {
    localStorage.clear()
  })

  it('manda al login si no hay sesion', () => {
    dibujarApp('/admin')

    expect(screen.getByText('Pagina login')).toBeInTheDocument()
    expect(screen.queryByText('Pagina admin')).not.toBeInTheDocument()
  })

  it('muestra la pagina si el usuario tiene el rol permitido', () => {
    guardarSesion({ id: 1, rol: 'admin', token: crearTokenDePrueba(10) })

    dibujarApp('/admin')

    expect(screen.getByText('Pagina admin')).toBeInTheDocument()
  })

  it('manda al vendedor a su pagina si intenta entrar a la del admin', () => {
    guardarSesion({ id: 2, rol: 'vendedor', token: crearTokenDePrueba(10) })

    dibujarApp('/admin')

    expect(screen.getByText('Pagina vendedor')).toBeInTheDocument()
  })

  it('manda al admin a su pagina si intenta entrar a una pagina solo de vendedor', () => {
    guardarSesion({ id: 1, rol: 'admin', token: crearTokenDePrueba(10) })

    dibujarApp('/vendedor')

    expect(screen.getByText('Pagina admin')).toBeInTheDocument()
  })

  it('manda al inicio si el rol no es admin ni vendedor', () => {
    guardarSesion({ id: 5, rol: 'ui', token: crearTokenDePrueba(10) })

    dibujarApp('/admin')

    expect(screen.getByText('Pagina inicio')).toBeInTheDocument()
  })

  it('manda al login si el token de la sesion ya vencio', () => {
    guardarSesion({ id: 1, rol: 'admin', token: crearTokenDePrueba(-1) })

    dibujarApp('/admin')

    expect(screen.getByText('Pagina login')).toBeInTheDocument()
  })
})
