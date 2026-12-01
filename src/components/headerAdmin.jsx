import { NavLink } from 'react-router'
import BarraNavegacion from './barraNavegacion'

// Muestra la barra de navegacion para el administrador
const HeaderAdmin = () => {
  return (
    <BarraNavegacion>
      {/* Enlaces a las paginas de administracion */}
      <li><NavLink to="/admin">Inicio Admin</NavLink></li>
      <li><NavLink to="/usuarios">👥 Gestionar Usuarios</NavLink></li>
      <li><NavLink to="/gestionarCitas">📅 Gestionar Citas</NavLink></li>
      <li><NavLink to="/login">🔐 Cerrar Sesión</NavLink></li>
    </BarraNavegacion>
  )
}

export default HeaderAdmin
