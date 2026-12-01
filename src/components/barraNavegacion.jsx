import { useState } from 'react'
import { NavLink } from 'react-router'

// Barra de navegacion que comparten los tres headers (clientes, admin y vendedor)
// children son los enlaces <li> que cada header pone dentro del menu
// En pantallas chicas los enlaces se esconden y aparece el boton de hamburguesa ☰
const BarraNavegacion = ({ children }) => {
  // Indica si el menu esta abierto en pantallas chicas
  const [menuAbierto, setMenuAbierto] = useState(false)

  // Si el menu esta abierto se le agrega la clase "abierto" para mostrarlo
  let clasesMenu = 'nav-links'
  if (menuAbierto) {
    clasesMenu = 'nav-links abierto'
  }

  return (
    <nav className="site-nav">
      <div className="nav-inner">
        {/* Logo y nombre que llevan al inicio */}
        <NavLink className="site-brand fw-bold fs-4" to="/">
          <img className="align-middle me-2" src="/Logo.png" alt="" width="32" height="32" />
          Veterinaria Liry
        </NavLink>

        {/* Boton de hamburguesa: solo se ve en pantallas chicas (ver index.css) */}
        {/* Cada clic cambia menuAbierto de true a false o al reves */}
        <button
          className="nav-toggle"
          type="button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          {menuAbierto ? '✕' : '☰'}
        </button>

        {/* Enlaces del menu */}
        <ul className={clasesMenu}>{children}</ul>
      </div>
    </nav>
  )
}

export default BarraNavegacion
