import { useEffect, useState } from 'react'
import HeaderAdmin from '../../components/headerAdmin'
import Footer from '../../components/footer'
import Cargando from '../../components/cargando'
import { obtenerUsuarioActual } from '../../services/api'
import {
  crearUsuario,
  editarUsuario,
  eliminarUsuario as eliminarUsuarioApi,
  obtenerUsuarios,
  obtenerUsuariosGuardados,
} from '../../services/usuarios'

// Devuelve el nombre del rol que se muestra en la tabla
const nombreDelRol = (rol) => {
  if (rol === 'admin') {
    return 'Admin'
  }
  return 'Vendedor'
}

// Devuelve el color de la etiqueta del rol rojo para admin y azul para vendedor
const colorDelRol = (rol) => {
  if (rol === 'admin') {
    return 'badge bg-danger'
  }
  return 'badge bg-primary'
}

// Devuelve el color de la etiqueta del estado verde si esta activo y gris si no
const colorDelEstado = (estado) => {
  if (estado === 'Activo') {
    return 'badge bg-success'
  }
  return 'badge bg-secondary'
}

// Muestra la tabla de usuarios y el formulario para crearlos o editarlos
const Usuarios = () => {
  // guarda la lista de usuarios que se ve en la tabla
  const [usuarios, setUsuarios] = useState([])
  // indica si todavia se esta esperando al backend
  const [cargando, setCargando] = useState(true)
  // indica si se esta guardando o eliminando un usuario
  const [guardando, setGuardando] = useState(false)

  // Guarda lo que se escribe en cada campo del formulario
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [rol, setRol] = useState('vendedor')
  const [estado, setEstado] = useState('Activo')

  // Guarda el id del usuario que se esta editando
  // Si vale null significa que se esta creando un usuario nuevo
  const [idEditando, setIdEditando] = useState(null)

  // Indica si el formulario se ve o esta escondido
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  // id del admin que inicio sesion, para no dejar que se elimine a si mismo
  const usuarioActual = obtenerUsuarioActual()
  let idAdminActual = null
  if (usuarioActual !== null) {
    idAdminActual = usuarioActual.id
  }

  // pide los usuarios al backend una vez cuando se abre la pagina
  useEffect(() => {
    obtenerUsuarios()
      .then((lista) => setUsuarios(lista))
      .catch(() => {
        // si el backend no responde se muestra la ultima lista guardada en el localstorage
        setUsuarios(obtenerUsuariosGuardados())
        window.alert('No se pudieron cargar los usuarios')
      })
      // finally se ejecuta siempre, haya salido bien o mal
      .finally(() => setCargando(false))
  }, [])

  // Deja todos los campos del formulario en blanco
  const limpiarCampos = () => {
    setNombre('')
    setApellido('')
    setCorreo('')
    setPassword('')
    setRol('vendedor')
    setEstado('Activo')
  }

  // Abre el formulario en blanco para crear un usuario
  const abrirFormularioNuevo = () => {
    limpiarCampos()
    setIdEditando(null)
    setMostrarFormulario(true)
  }

  // Abre el formulario con los datos del usuario que se quiere editar
  // la contraseña queda vacia: si no se escribe una nueva se mantiene la anterior
  const abrirFormularioEditar = (usuario) => {
    setNombre(usuario.nombre)
    setApellido(usuario.apellido || '')
    setCorreo(usuario.correo)
    setPassword('')
    setRol(usuario.rol)
    setEstado(usuario.estado)
    setIdEditando(usuario.id)
    setMostrarFormulario(true)
  }

  // Esconde el formulario y lo deja en blanco
  const cerrarFormulario = () => {
    limpiarCampos()
    setIdEditando(null)
    setMostrarFormulario(false)
  }

  // Guarda el usuario en el backend cuando se envia el formulario
  const guardarUsuario = async (event) => {
    // Evita que la pagina se recargue
    event.preventDefault()

    // Arma el usuario con lo que se escribio en el formulario
    const usuario = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      correo: correo.trim().toLowerCase(),
      password: password,
      rol: rol,
      estado: estado,
    }

    setGuardando(true)
    try {
      if (idEditando === null) {
        // Si es un usuario nuevo hace un POST
        const listaNueva = await crearUsuario(usuario)
        setUsuarios(listaNueva)
        window.alert('Usuario creado con éxito.')
      } else {
        // Si se esta editando hace un PUT con el id del usuario
        const listaNueva = await editarUsuario(idEditando, usuario)
        setUsuarios(listaNueva)
        window.alert('Usuario editado con éxito.')
      }
      cerrarFormulario()
    } catch (error) {
      // muestra el mensaje del backend, por ejemplo "Ya existe un usuario con ese correo"
      window.alert(`No se pudo guardar el usuario: ${error.message}`)
    } finally {
      setGuardando(false)
    }
  }

  // Pregunta si se quiere eliminar el usuario y despues le pide al backend que lo borre
  const eliminarUsuario = async (usuario) => {
    // window.confirm muestra un pop up con Aceptar y Cancelar y devuelve true o false
    if (!window.confirm(`¿Estás seguro de eliminar al usuario ${usuario.nombre}?`)) {
      return
    }

    setGuardando(true)
    try {
      const listaNueva = await eliminarUsuarioApi(usuario.id)
      setUsuarios(listaNueva)
      window.alert('Usuario eliminado.')
    } catch (error) {
      window.alert(`No se pudo eliminar el usuario: ${error.message}`)
    } finally {
      setGuardando(false)
    }
  }

  // Elige el titulo del formulario segun si se crea o se edita
  let tituloFormulario = 'Nuevo usuario'
  // al crear la contraseña es obligatoria, al editar es opcional
  let ayudaPassword = 'Mínimo 4 caracteres.'
  if (idEditando !== null) {
    tituloFormulario = 'Editar usuario'
    ayudaPassword = 'Déjala vacía para mantener la contraseña actual.'
  }

  return (
    <>
      <HeaderAdmin />

      <main className="container py-5">
        {/* Titulo de la pagina y boton para crear usuario */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <p className="text-primary fw-semibold mb-1">Administración de Usuarios</p>
            <h1 className="fw-bold mb-0">Usuarios</h1>
          </div>
          <button className="btn btn-primary" type="button" onClick={abrirFormularioNuevo}>+ Crear usuario</button>
        </div>

        {/* El formulario solo aparece cuando mostrarFormulario es verdadero */}
        {mostrarFormulario && (
          <form className="card card-body mb-4" onSubmit={guardarUsuario}>
            <h2 className="h5">{tituloFormulario}</h2>

            {/* htmlFor une cada etiqueta con su campo por el id */}
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="usuario-nombre" className="form-label">Nombre</label>
                <input
                  id="usuario-nombre"
                  className="form-control"
                  autoComplete="off"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="usuario-apellido" className="form-label">Apellido <span className="text-muted">(opcional)</span></label>
                <input
                  id="usuario-apellido"
                  className="form-control"
                  autoComplete="off"
                  value={apellido}
                  onChange={(event) => setApellido(event.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="usuario-correo" className="form-label">Correo</label>
                <input
                  id="usuario-correo"
                  className="form-control"
                  type="email"
                  autoComplete="off"
                  value={correo}
                  onChange={(event) => setCorreo(event.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="usuario-password" className="form-label">Contraseña</label>
                {/* al crear es obligatoria (required), al editar no */}
                <input
                  id="usuario-password"
                  className="form-control"
                  type="password"
                  autoComplete="new-password"
                  minLength={4}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required={idEditando === null}
                />
                <div className="form-text">{ayudaPassword}</div>
              </div>
              <div className="col-md-6">
                <label htmlFor="usuario-rol" className="form-label">Rol</label>
                <select id="usuario-rol" className="form-select" value={rol} onChange={(event) => setRol(event.target.value)}>
                  <option value="vendedor">Vendedor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="usuario-estado" className="form-label">Estado</label>
                <select id="usuario-estado" className="form-select" value={estado} onChange={(event) => setEstado(event.target.value)}>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>
            </div>

            <div className="mt-3">
              <button className="btn btn-success me-2" type="submit" disabled={guardando}>
                {guardando && <span className="spinner-border spinner-border-sm me-2" />}
                Guardar
              </button>
              <button className="btn btn-secondary" type="button" onClick={cerrarFormulario}>Cancelar</button>
            </div>
          </form>
        )}

        {/* Mientras carga se ve el spinner, despues la tabla con los datos de cada usuario */}
        {cargando ? <Cargando /> : (
        <div className="card border-0 shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Crea una fila por cada usuario */}
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      {/* trim quita el espacio del final cuando no hay apellido */}
                      <td>{`${usuario.nombre} ${usuario.apellido || ''}`.trim()}</td>
                      <td>{usuario.correo}</td>
                      <td>
                        <span className={colorDelRol(usuario.rol)}>
                          {nombreDelRol(usuario.rol)}
                        </span>
                      </td>
                      <td>
                        <span className={colorDelEstado(usuario.estado)}>
                          {usuario.estado}
                        </span>
                      </td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-primary me-2" type="button" onClick={() => abrirFormularioEditar(usuario)}>
                          Editar
                        </button>
                        {/* el admin no puede eliminar su propia cuenta */}
                        <button
                          className="btn btn-sm btn-outline-danger"
                          type="button"
                          disabled={guardando || usuario.id === idAdminActual}
                          onClick={() => eliminarUsuario(usuario)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        )}
      </main>

      <Footer />
    </>
  )
}

export default Usuarios
