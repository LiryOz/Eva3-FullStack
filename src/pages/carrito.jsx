import { useState } from 'react'
import Header from '../components/header'
import Footer from '../components/footer'
import {
  cambiarCantidadCarrito,
  obtenerCarrito,
  quitarProductoDelCarrito,
} from '../services/carrito'
import { obtenerLinkDePago } from '../services/compras'

// Suma el precio por la cantidad de cada producto para obtener el total
const calcularTotal = (productos) => {
  let total = 0
  for (const producto of productos) {
    total = total + producto.precio * producto.cantidad
  }
  return total
}

// Muestra los productos del carrito y el formulario para comprar
const Carrito = () => {
  // Guarda los productos que se ven en la tabla
  const [productos, setProductos] = useState(obtenerCarrito())
  // Guarda la opcion de entrega elegida envio o retiro
  const [tipoEntrega, setTipoEntrega] = useState('')
  // Indica si se esta esperando el link de pago de webpay
  const [pagando, setPagando] = useState(false)

  // Cambia cuantas unidades se llevan de un producto
  const actualizarCantidad = (id, cantidad) => {
    // No permite cantidades menores a uno
    if (cantidad < 1) {
      return
    }
    cambiarCantidadCarrito(id, cantidad)
    setProductos(obtenerCarrito())
  }

  // Saca un producto del carrito
  const quitarProducto = (id) => {
    quitarProductoDelCarrito(id)
    setProductos(obtenerCarrito())
  }

  // Cuando se envia el formulario pide el link de pago y manda al usuario a webpay
  // El carrito no se vacia aqui, se vacia en compraRealizada si el pago sale bien
  const finalizarCompra = async (event) => {
    // Evita que la pagina se recargue
    event.preventDefault()
    setPagando(true)

    try {
      // el backend crea la transaccion y devuelve la url y el token
      const datosLinkDePago = await obtenerLinkDePago(productos)
      // se cambia de pagina al formulario de pago de webpay
      window.location.href = `${datosLinkDePago.url}?token_ws=${datosLinkDePago.token}`
    } catch {
      window.alert('No se pudo conectar con Webpay, intenta de nuevo')
      setPagando(false)
    }
  }

  const total = calcularTotal(productos)

  return (
    <>
      <Header />
      <main className="container py-5">
        <h1 className="mb-4">Mi carrito</h1>

        {/* Si no hay productos muestra un mensaje, si hay muestra la tabla y el formulario */}
        {productos.length === 0 ? (
          <p className="text-muted">El carrito está vacío</p>
        ) : (
          <>
            {/* Tabla con los productos del carrito */}
            <div className="table-responsive mb-4">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                    <th>Accion</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Crea una fila por cada producto */}
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>
                        <img
                          src={producto.imagen}
                          alt=""
                          width="48"
                          height="48"
                          className="me-2"
                          style={{ objectFit: 'contain' }}
                        />
                        {producto.nombre}
                      </td>
                      <td>${producto.precio.toLocaleString('es-CL')}</td>
                      <td>
                        {/* Campo para cambiar la cantidad */}
                        <input
                          className="form-control"
                          type="number"
                          min="1"
                          value={producto.cantidad}
                          aria-label={`Cantidad de ${producto.nombre}`}
                          onChange={(event) => actualizarCantidad(producto.id, Number(event.target.value))}
                          style={{ maxWidth: '90px' }}
                        />
                      </td>
                      {/* Subtotal es el precio por la cantidad */}
                      <td>${(producto.precio * producto.cantidad).toLocaleString('es-CL')}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          type="button"
                          onClick={() => quitarProducto(producto.id)}
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan="3">Total</th>
                    <th colSpan="2">${total.toLocaleString('es-CL')}</th>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Formulario con los datos del cliente */}
            <section className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h2 className="h4 mb-3">Datos para la compra</h2>
                <form onSubmit={finalizarCompra}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="nombreCliente">Nombre</label>
                      <input className="form-control" id="nombreCliente" name="nombre" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="correoCliente">Correo</label>
                      <input className="form-control" id="correoCliente" name="correo" type="email" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="telefonoCliente">Teléfono</label>
                      <input className="form-control" id="telefonoCliente" name="telefono" type="tel" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="tipoEntrega">Entrega</label>
                      <select
                        className="form-select"
                        id="tipoEntrega"
                        name="entrega"
                        value={tipoEntrega}
                        onChange={(event) => setTipoEntrega(event.target.value)}
                        required
                      >
                        <option value="">Elige una opcion</option>
                        <option value="envio">Envío a domicilio</option>
                        <option value="retiro">Retiro en tienda</option>
                      </select>
                    </div>

                    {/* El campo de direccion solo aparece si se elige envio */}
                    {tipoEntrega === 'envio' && (
                      <div className="col-12">
                        <label className="form-label" htmlFor="direccion">Dirección de envío</label>
                        <input className="form-control" id="direccion" name="direccion" required />
                      </div>
                    )}

                    <div className="col-12">
                      {/* Mientras se pide el link el boton se desactiva y muestra un spinner */}
                      <button className="btn btn-primary" type="submit" disabled={pagando}>
                        {pagando && <span className="spinner-border spinner-border-sm me-2" />}
                        {pagando ? 'Redirigiendo a Webpay...' : 'Pagar con Webpay'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}

export default Carrito
