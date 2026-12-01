import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Header from '../components/header'
import Footer from '../components/footer'
import Cargando from '../components/cargando'
import { confirmarPago } from '../services/compras'
import { vaciarCarrito } from '../services/carrito'

// Pagina a la que webpay devuelve al usuario despues de pagar
// Segun los datos que vienen en la url se sabe como termino el pago:
// - token_ws: el usuario pago (aprobado o rechazado por el banco), hay que confirmar
// - TBK_TOKEN: el usuario cancelo el pago en webpay
// - solo TBK_ORDEN_COMPRA: se acabo el tiempo para pagar (timeout)
// - nada de lo anterior: error raro
const CompraRealizada = () => {
  // lee los datos que webpay puso en la url (?token_ws=...)
  const [parametros] = useSearchParams()
  const tokenWs = parametros.get('token_ws')
  const tbkToken = parametros.get('TBK_TOKEN')
  const tbkOrdenCompra = parametros.get('TBK_ORDEN_COMPRA')

  // revisa la url para saber en que estado parte la pagina
  let estadoInicial = 'error'
  if (tokenWs && !tbkToken) {
    // el usuario pago, falta preguntarle a webpay si fue aprobado
    estadoInicial = 'cargando'
  } else if (tbkToken) {
    estadoInicial = 'cancelado'
  } else if (tbkOrdenCompra) {
    estadoInicial = 'timeout'
  }

  // estado puede ser: 'cargando', 'aprobado', 'rechazado', 'cancelado', 'timeout' o 'error'
  const [estado, setEstado] = useState(estadoInicial)
  // guarda la respuesta de webpay para mostrar el comprobante
  const [voucher, setVoucher] = useState(null)
  // evita confirmar dos veces (en modo desarrollo react ejecuta el useEffect dos veces)
  const yaSeConfirmo = useRef(false)

  // si hay que confirmar el pago se le pregunta al backend
  useEffect(() => {
    if (estadoInicial !== 'cargando' || yaSeConfirmo.current) return
    yaSeConfirmo.current = true

    confirmarPago(tokenWs)
      .then((respuesta) => {
        setVoucher(respuesta)
        // el pago se aprueba si el status es AUTHORIZED y el codigo de respuesta es 0
        if (respuesta.status === 'AUTHORIZED' && respuesta.response_code === 0) {
          vaciarCarrito()
          setEstado('aprobado')
        } else {
          setEstado('rechazado')
        }
      })
      .catch(() => setEstado('error'))
  }, [estadoInicial, tokenWs])

  return (
    <>
      <Header />
      <main className="container py-5" style={{ maxWidth: '600px' }}>
        {estado === 'cargando' && <Cargando texto="Confirmando tu pago..." />}

        {estado === 'aprobado' && (
          <div className="card border-success shadow-sm">
            <div className="card-body p-4">
              <h1 className="h3 text-success mb-3">✅ ¡Compra realizada con éxito!</h1>
              {/* comprobante con los datos que devolvio webpay */}
              <ul className="list-unstyled mb-4">
                <li><strong>Orden de compra:</strong> {voucher.buy_order}</li>
                <li><strong>Monto:</strong> ${voucher.amount.toLocaleString('es-CL')}</li>
                <li><strong>Código de autorización:</strong> {voucher.authorization_code}</li>
                <li><strong>Tarjeta:</strong> **** {voucher.card_detail?.card_number}</li>
                <li><strong>Fecha:</strong> {new Date(voucher.transaction_date).toLocaleString('es-CL')}</li>
              </ul>
              <Link className="btn btn-primary" to="/tienda">Seguir comprando</Link>
            </div>
          </div>
        )}

        {estado === 'rechazado' && (
          <div className="alert alert-danger">
            <h1 className="h4">❌ El banco rechazó el pago</h1>
            <p>Tus productos siguen en el carrito, puedes intentar con otra tarjeta.</p>
            <Link className="btn btn-outline-danger" to="/carrito">Volver al carrito</Link>
          </div>
        )}

        {estado === 'cancelado' && (
          <div className="alert alert-warning">
            <h1 className="h4">Cancelaste el pago</h1>
            <p>No se hizo ningún cobro. Tus productos siguen en el carrito.</p>
            <Link className="btn btn-outline-dark" to="/carrito">Volver al carrito</Link>
          </div>
        )}

        {estado === 'timeout' && (
          <div className="alert alert-warning">
            <h1 className="h4">Se acabó el tiempo para pagar</h1>
            <p>No se hizo ningún cobro. Puedes intentarlo de nuevo.</p>
            <Link className="btn btn-outline-dark" to="/carrito">Volver al carrito</Link>
          </div>
        )}

        {estado === 'error' && (
          <div className="alert alert-danger">
            <h1 className="h4">Ocurrió un error con el pago</h1>
            <p>No pudimos confirmar tu compra. Intenta de nuevo más tarde.</p>
            <Link className="btn btn-outline-danger" to="/carrito">Volver al carrito</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}

export default CompraRealizada
