import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { obtenerCarrito } from '../services/carrito'
import BarraNavegacion from './barraNavegacion'

// Suma cuantas unidades hay en total dentro del carrito
const contarProductosDelCarrito = () => {
  let total = 0
  for (const producto of obtenerCarrito()) {
    total = total + producto.cantidad
  }
  return total
}

// Muestra la barra de navegacion de arriba para los clientes
const Header = () => {
  // Guarda el numero que se ve al lado de la palabra Carrito
  const [cantidadCarrito, setCantidadCarrito] = useState(contarProductosDelCarrito())

  // Escucha cuando se agregan o quitan productos para actualizar el numero
  useEffect(() => {
    const actualizarCantidad = () => {
      setCantidadCarrito(contarProductosDelCarrito())
    }

    // El aviso carritoActualizado lo envia el archivo services/carrito.js
    window.addEventListener('carritoActualizado', actualizarCantidad)

    // Deja de escuchar cuando el header se quita de la pantalla
    return () => window.removeEventListener('carritoActualizado', actualizarCantidad)
  }, [])

  return (
    <BarraNavegacion>
      {/* Enlaces del menu */}
      <li><NavLink to="/">Inicio</NavLink></li>
      <li><NavLink to="/tienda">Tienda</NavLink></li>
      <li><NavLink to="/login">🔑 Iniciar Sesión</NavLink></li>
      <li className="nav-cart">
        <NavLink to="/carrito">🛒 Carrito <span className="cart-count">{cantidadCarrito}</span></NavLink>
      </li>
    </BarraNavegacion>
  )
}

export default Header
