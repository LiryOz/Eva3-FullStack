import { useEffect, useState } from 'react'
import HeaderVendedor from '../../../components/headerVendedor'
import Footer from '../../../components/footer'
import Cargando from '../../../components/cargando'
import {
  agregarProducto,
  cargarProductos,
  editarProducto,
  eliminarProducto as eliminarProductoApi,
  obtenerProductos,
} from '../../../services/productos'

// Muestra la pagina donde el vendedor agrega, edita y elimina productos
const Vendedor = () => {
  // Guarda la lista de productos que se ve en la tabla
  const [productos, setProductos] = useState([])
  // Indica si se esta esperando la lista del backend
  const [cargando, setCargando] = useState(true)
  // Indica si se esta guardando o eliminando un producto
  const [guardando, setGuardando] = useState(false)

  // Al abrir la pagina pide la lista actualizada al backend
  useEffect(() => {
    cargarProductos()
      .then(() => setProductos(obtenerProductos()))
      .catch(() => window.alert('No se pudieron cargar los productos'))
      .finally(() => setCargando(false))
  }, [])

  // Guarda lo que se escribe en cada campo del formulario
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState('')
  const [imagen, setImagen] = useState('')

  // Guarda el id del producto que se esta editando
  // Si vale null significa que se esta creando un producto nuevo
  const [idEditando, setIdEditando] = useState(null)

  // Indica si el formulario se ve o esta escondido
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  // Deja todos los campos del formulario en blanco
  const limpiarCampos = () => {
    setNombre('')
    setDescripcion('')
    setPrecio('')
    setImagen('')
  }

  // Abre el formulario en blanco para crear un producto
  const abrirFormularioNuevo = () => {
    limpiarCampos()
    setIdEditando(null)
    setMostrarFormulario(true)
  }

  // Abre el formulario con los datos del producto que se quiere editar
  const abrirFormularioEditar = (producto) => {
    setNombre(producto.nombre)
    setDescripcion(producto.descripcion)
    setPrecio(producto.precio)
    setImagen(producto.imagen)
    setIdEditando(producto.id)
    setMostrarFormulario(true)
  }

  // Esconde el formulario y lo deja en blanco
  const cerrarFormulario = () => {
    limpiarCampos()
    setIdEditando(null)
    setMostrarFormulario(false)
  }

  // Guarda el producto en el backend cuando se envia el formulario
  // el id ya no se calcula aqui, lo asigna el backend
  const guardarProducto = async (event) => {
    // Evita que la pagina se recargue
    event.preventDefault()

    // Usa el logo si no se escribio una imagen
    let rutaImagen = imagen
    if (rutaImagen === '') {
      rutaImagen = '/Logo.png'
    }

    // Arma el producto con lo que se escribio en el formulario
    const producto = {
      nombre: nombre,
      descripcion: descripcion,
      precio: Number(precio),
      imagen: rutaImagen,
    }

    setGuardando(true)
    try {
      if (idEditando === null) {
        // Si es un producto nuevo hace un POST
        await agregarProducto(producto)
        window.alert('Producto agregado con éxito.')
      } else {
        // Si se esta editando hace un PUT con el id del producto
        await editarProducto(idEditando, producto)
        window.alert('Producto editado con éxito.')
      }
      // Muestra la lista actualizada y cierra el formulario
      setProductos(obtenerProductos())
      cerrarFormulario()
    } catch {
      window.alert('No se pudo guardar el producto.')
    } finally {
      setGuardando(false)
    }
  }

  // Le pide al backend que elimine un producto
  const eliminarProducto = async (id) => {
    // Pregunta antes de borrar para evitar errores
    if (!window.confirm('¿Seguro que quieres eliminar este producto?')) {
      return
    }

    setGuardando(true)
    try {
      await eliminarProductoApi(id)
      setProductos(obtenerProductos())
      window.alert('Producto eliminado.')
    } catch {
      window.alert('No se pudo eliminar el producto.')
    } finally {
      setGuardando(false)
    }
  }

  // Elige el titulo del formulario segun si se crea o se edita
  let tituloFormulario = 'Nuevo producto'
  if (idEditando !== null) {
    tituloFormulario = 'Editar producto'
  }

  return (
    <>
      <HeaderVendedor />
      <main className="container py-5">
        {/* Titulo y boton para agregar productos */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>Productos</h1>
          <button className="btn btn-primary" type="button" onClick={abrirFormularioNuevo}>
            Agregar producto
          </button>
        </div>

        {/* El formulario solo aparece cuando mostrarFormulario es verdadero */}
        {mostrarFormulario && (
          <form className="card card-body mb-4" onSubmit={guardarProducto}>
            <h2 className="h5">{tituloFormulario}</h2>

            {/* Cada campo guarda lo que se escribe en su propia variable */}
            {/* htmlFor une cada etiqueta con su campo por el id */}
            <label htmlFor="producto-nombre" className="form-label">Nombre</label>
            <input
              id="producto-nombre"
              className="form-control mb-2"
              placeholder="Ej: Cama para gatos"
              autoComplete="off"
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              required
            />
            <label htmlFor="producto-descripcion" className="form-label">Descripción</label>
            <input
              id="producto-descripcion"
              className="form-control mb-2"
              placeholder="Breve descripción del producto"
              autoComplete="off"
              value={descripcion}
              onChange={(event) => setDescripcion(event.target.value)}
              required
            />
            <label htmlFor="producto-precio" className="form-label">Precio (CLP)</label>
            <input
              id="producto-precio"
              className="form-control mb-2"
              type="number"
              min="1"
              step="1"
              placeholder="Ej: 9990"
              value={precio}
              onChange={(event) => setPrecio(event.target.value)}
              required
            />
            <label htmlFor="producto-imagen" className="form-label">Ruta de imagen <span className="text-muted">(opcional)</span></label>
            <input
              id="producto-imagen"
              className="form-control mb-3"
              placeholder="/imagenProducto1.png"
              autoComplete="off"
              value={imagen}
              onChange={(event) => setImagen(event.target.value)}
            />

            <div>
              <button className="btn btn-success me-2" type="submit" disabled={guardando}>
                {guardando && <span className="spinner-border spinner-border-sm me-2" />}
                Guardar
              </button>
              <button className="btn btn-secondary" type="button" onClick={cerrarFormulario}>Cancelar</button>
            </div>
          </form>
        )}

        {/* Mientras carga se ve el spinner, despues la tabla con los productos */}
        {cargando ? <Cargando texto="Cargando productos..." /> : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Gestión de Productos</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {/* Crea una fila por cada producto */}
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td>{producto.nombre}</td>
                  {/* toLocaleString agrega los puntos de miles al precio */}
                  <td>${producto.precio.toLocaleString('es-CL')}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-2" type="button" onClick={() => abrirFormularioEditar(producto)}>
                      Editar
                    </button>
                    <button className="btn btn-sm btn-outline-danger" type="button" disabled={guardando} onClick={() => eliminarProducto(producto.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </main>
      <Footer />
    </>
  )
}

export default Vendedor
