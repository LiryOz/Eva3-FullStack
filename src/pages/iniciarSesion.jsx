import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Header from '../components/header'
import Footer from '../components/footer'
import {
  guardarSesion,
  iniciarSesion,
  mensajeCredencialesIncorrectas,
  obtenerUsuarioActual,
  usarTokenUI,
} from '../services/api'

// cuentas de prueba que existen en el backend (repositories/usersRepository.py)
// es un proyecto de estudiantes, por eso se muestran en pantalla
const usuariosDePrueba = [
  { rol: 'Admin', correo: 'admin@liry.cl', contrasena: 'H0clFnDwxx31Q35VhXbq' },
  { rol: 'Vendedor', correo: 'vendedor1@liry.cl', contrasena: 'mxXKNfKpHLHf6He5T1EF' },
]

// textos de los dos avisos de error
const errorCredenciales = '❌ Credenciales incorrectas. Intenta nuevamente.'
const errorServidor = '❌ No se pudo conectar con el servidor. Espera un momento e intenta nuevamente.'

// Muestra el formulario para entrar como administrador o vendedor
const IniciarSesion = () => {
  // Permite cambiar de pagina desde el codigo
  const navigate = useNavigate()
  // Texto del aviso de error; si esta vacio no se muestra nada
  const [mensajeError, setMensajeError] = useState('')
  // Indica si se esta esperando la respuesta del backend
  const [cargando, setCargando] = useState(false)
  // referencias a los campos para poder rellenarlos con los botones "Usar"
  const campoCorreo = useRef(null)
  const campoContrasena = useRef(null)

  // escribe en el formulario el correo y la contraseña de una cuenta de prueba
  const usarCuenta = (cuenta) => {
    campoCorreo.current.value = cuenta.correo
    campoContrasena.current.value = cuenta.contrasena
    setMensajeError('')
  }

  // si alguien tenia la sesion abierta y vuelve al login se cierra su sesion
  // y se vuelve a usar el token de la ui
  useEffect(() => {
    if (obtenerUsuarioActual() !== null) {
      usarTokenUI().catch(() => {})
    }
  }, [])

  // Revisa el correo y la contraseña cuando se envia el formulario
  const revisarDatos = async (event) => {
    // Evita que la pagina se recargue
    event.preventDefault()

    // Lee lo que se escribio en cada campo usando su atributo name
    const datos = new FormData(event.currentTarget)
    // Quita espacios y pasa el correo a minusculas para compararlo mejor
    const correo = datos.get('email').trim().toLowerCase()
    const contrasena = datos.get('password')

    // muestra el spinner mientras el backend responde
    setCargando(true)

    try {
      // le pregunta al backend si el correo y la contraseña son correctos
      const usuario = await iniciarSesion(correo, contrasena)

      if (usuario.rol === 'admin') {
        // guarda el token del admin y lo manda a su panel
        guardarSesion(usuario)
        navigate('/admin')
      } else if (usuario.rol === 'vendedor') {
        // guarda el token del vendedor y lo manda a su pagina de productos
        guardarSesion(usuario)
        navigate('/vendedor')
      } else {
        // la cuenta de la ui u otro rol no pueden entrar
        setMensajeError(errorCredenciales)
        setCargando(false)
      }
    } catch (error) {
      if (error.message === mensajeCredencialesIncorrectas) {
        // el backend respondio que el correo o la contraseña estan mal
        setMensajeError(errorCredenciales)
      } else {
        // el backend no respondio (apagado, despertando en render o sin internet)
        setMensajeError(errorServidor)
      }
      setCargando(false)
    }
  }

  return (
    <>
      <Header />
      <main>
        <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
          <div className="card bg-secondary p-4" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 className="text-center mb-4">Iniciar Sesión</h2>

            {/* cuentas de ejemplo que existen en el backend para poder probar */}
            {/* el boton Usar rellena el formulario para no equivocarse al escribir */}
            <div className="alert alert-light text-dark small">
              <strong>Usuarios de prueba:</strong>
              {usuariosDePrueba.map((cuenta) => (
                <div key={cuenta.correo} className="d-flex justify-content-between align-items-center gap-2 mt-2">
                  <span>
                    {cuenta.rol}: {cuenta.correo}<br />
                    <code>{cuenta.contrasena}</code>
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => usarCuenta(cuenta)}
                  >
                    Usar {cuenta.rol}
                  </button>
                </div>
              ))}
            </div>

            {/* Formulario de correo y contraseña */}
            <form onSubmit={revisarDatos}>
              <div className="mb-3">
                <label htmlFor="input-email" className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  id="input-email"
                  name="email"
                  placeholder="ejemplo@tienda.cl"
                  autoComplete="username"
                  required
                  ref={campoCorreo}
                  onChange={() => setMensajeError('')}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="input-password" className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="form-control"
                  id="input-password"
                  name="password"
                  placeholder="****"
                  autoComplete="current-password"
                  required
                  ref={campoContrasena}
                  onChange={() => setMensajeError('')}
                />
              </div>
              {/* Mientras se espera al backend el boton se desactiva y muestra un spinner */}
              <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
                {cargando && <span className="spinner-border spinner-border-sm me-2" />}
                {cargando ? 'Ingresando...' : 'Ingresar'}
              </button>
            </form>

            {/* Mensaje de error que solo aparece si algo salio mal */}
            {mensajeError !== '' && (
              <div className="alert alert-danger bg-white text-danger fw-semibold mt-3 mb-0 text-center" role="alert">
                {mensajeError}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default IniciarSesion
