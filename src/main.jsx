import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import Inicio from './pages/inicio.jsx'
import App from './App.jsx'
import Tienda from './pages/tienda.jsx'
import IniciarSesion from './pages/iniciarSesion.jsx'
import Carrito from './pages/carrito.jsx'
import CompraRealizada from './pages/compraRealizada.jsx'
import AgendarHora from './pages/agendarHora.jsx'
import Ayuda from './pages/ayuda.jsx'
import Admin from './pages/Admin/admin.jsx'
import GestionarCitas from './pages/Admin/gestionarCitas.jsx'
import Usuarios from './pages/Admin/usuarios.jsx'
import Vendedor from './pages/Admin/Vendedor/vendedor.jsx'
import RutaProtegida from './components/rutaProtegida.jsx'
import { revisarToken } from './services/api'
import { cargarProductos } from './services/productos'

// el localstorage es un espacio del navegador donde la app guarda el carrito, el token y el usuario
// NO se borra al recargar: asi el admin o vendedor sigue con su sesion abierta despues de un F5
// revisarToken mira el token guardado:
// - si no hay token o ya vencio pide el de la ui (y la sesion del admin/vendedor termina)
// - si le queda poco tiempo lo renueva
// despues, con ese token, trae los productos
try {
  await revisarToken()
  await cargarProductos()
} catch (error) {
  // si el backend no esta prendido la app se muestra igual pero sin productos
  console.error('No se pudo conectar con el backend', error)
}

// Busca el div con id root del index.html y dibuja ahi la aplicacion
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter permite cambiar de pagina sin recargar el navegador */}
    <BrowserRouter>
      {/* Cada Route une una direccion de la web con la pagina que se muestra */}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/login" element={<IniciarSesion />} />
        <Route path="/carrito" element={<Carrito />} />
        {/* pagina a la que vuelve webpay despues de pagar */}
        <Route path="/compraRealizada" element={<CompraRealizada />} />
        <Route path="/agendarHora" element={<AgendarHora />} />
        {/* manual de usuario que se abre con el boton "?" del menu */}
        <Route path="/ayuda" element={<Ayuda />} />
        {/* paginas protegidas: RutaProtegida solo las muestra si la sesion tiene el rol indicado */}
        <Route path="/admin" element={<RutaProtegida roles={['admin']}><Admin /></RutaProtegida>} />
        <Route path="/gestionarCitas" element={<RutaProtegida roles={['admin']}><GestionarCitas /></RutaProtegida>} />
        <Route path="/usuarios" element={<RutaProtegida roles={['admin']}><Usuarios /></RutaProtegida>} />
        {/* el backend deja al admin modificar productos, por eso tambien puede entrar aqui */}
        <Route path="/vendedor" element={<RutaProtegida roles={['vendedor', 'admin']}><Vendedor /></RutaProtegida>} />
        <Route path="/test" element={<App />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
