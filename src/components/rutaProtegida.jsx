import { Navigate } from 'react-router'
import { obtenerSesionActiva } from '../services/api'

// Envuelve una pagina y solo la muestra si el usuario tiene permiso para verla
// roles: lista de roles que pueden entrar, por ejemplo ['admin']
// children: la pagina que se quiere proteger
// Ejemplo de uso en main.jsx:
//   <RutaProtegida roles={['admin']}><Admin /></RutaProtegida>
//
// Ojo: esto solo esconde las paginas en la interfaz.
// La seguridad real esta en el backend, que revisa el rol dentro del token en cada peticion.
const RutaProtegida = ({ roles, children }) => {
  // usuario con sesion vigente, o null si no hay sesion o el token vencio
  const usuario = obtenerSesionActiva()

  // 1. no hay sesion: se manda al login
  // Navigate cambia de pagina; replace hace que el boton "atras" no vuelva aqui
  if (usuario === null) {
    return <Navigate to="/login" replace />
  }

  // 2. el usuario tiene uno de los roles permitidos: se muestra la pagina
  if (roles.includes(usuario.rol)) {
    return children
  }

  // 3. tiene sesion pero no tiene permiso: se manda a la pagina de su propio rol
  if (usuario.rol === 'admin') {
    return <Navigate to="/admin" replace />
  }
  if (usuario.rol === 'vendedor') {
    return <Navigate to="/vendedor" replace />
  }

  // cualquier otro caso va al inicio
  return <Navigate to="/" replace />
}

export default RutaProtegida
