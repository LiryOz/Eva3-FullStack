import { enviarConToken } from './api'

const baseEndpoint = '/api/v1/compras'

// pide al backend el link de pago de webpay para los productos del carrito
// solo se manda el id y la cantidad, el backend calcula el total con sus precios
export const obtenerLinkDePago = async (carrito) => {
  // identificador del usuario que compra (uno al azar porque la tienda no tiene login de clientes)
  const idSesion = crypto.randomUUID()
  // numero de orden unico, webpay acepta maximo 26 caracteres
  const ordenDeCompra = `ORD-${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

  const productos = carrito.map((producto) => ({ id: producto.id, cantidad: producto.cantidad }))

  return enviarConToken(`${baseEndpoint}/generar-link-pago`, {
    ordenDeCompra,
    idSesion,
    productos,
    // pagina a la que webpay vuelve al terminar, sirve en local y en render
    urlRetorno: `${window.location.origin}/compraRealizada`,
  })
}

// le pregunta al backend como termino el pago usando el token que devolvio webpay
export const confirmarPago = (tokenWebpay) => enviarConToken(`${baseEndpoint}/confirmar-pago`, { tokenWebpay })
