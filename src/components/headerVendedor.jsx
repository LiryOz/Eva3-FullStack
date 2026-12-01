import { NavLink } from 'react-router'
import BarraNavegacion from './barraNavegacion'

// Muestra la barra de navegacion para el vendedor
const HeaderVendedor = () => {
  return (
    <BarraNavegacion>
      {/* El vendedor solo tiene su pagina de productos y cerrar sesion */}
      <li><NavLink to="/vendedor">Inicio Vendedor</NavLink></li>
      <li><NavLink to="/login">🔐 Cerrar Sesión</NavLink></li>
    </BarraNavegacion>
  )
}

export default HeaderVendedor
