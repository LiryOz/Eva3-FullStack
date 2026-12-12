// direccion donde corre el backend de fastapi
// en render se define con la variable de entorno VITE_API_URL
const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

// cuenta de la ui que se usa para pedir el token inicial
// se leen del archivo .env (local) o de las variables de entorno de render
const correoUI = import.meta.env.VITE_CORREO_UI
const contrasenaUI = import.meta.env.VITE_CONTRASENA_UI

// nombres con los que se guardan el token y el usuario en el localstorage
const claveToken = 'tokenLiry'
const claveUsuario = 'usuarioLiry'

// si al token le quedan menos de estos minutos se pide uno nuevo al backend
const minutosParaRenovar = 5

// mensaje que se usa cuando el correo o la contraseña estan mal
// la pagina de login lo compara para saber que aviso mostrar
export const mensajeCredencialesIncorrectas = 'Credenciales incorrectas'

// manda el correo y la contraseña al backend y devuelve los datos del usuario con su token
// si el backend no esta encendido, fetch lanza su propio error (no es culpa de los datos)
export async function iniciarSesion(email, password) {
  const response = await fetch(`${API}/api/v1/auth/iniciar-sesion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  // 401 significa que el backend respondio, pero el correo o la contraseña estan mal
  if (response.status === 401) {
    throw new Error(mensajeCredencialesIncorrectas)
  }
  // cualquier otro error es un problema del servidor
  if (!response.ok) {
    throw new Error('No se pudo iniciar sesión')
  }
  return response.json()
}

// ---------------------------------------------------------------
// TOKEN: saber cuando vence, renovarlo y revisarlo
// ---------------------------------------------------------------

// devuelve el momento en que vence el token (en segundos), o 0 si no se puede leer
// un token jwt tiene 3 partes separadas por puntos: cabecera.datos.firma
// la parte de los datos trae "exp", que es la fecha de vencimiento
// ojo: aqui solo se LEE el token, quien revisa que la firma sea valida es el backend
export const obtenerVencimientoToken = (token) => {
  // si no hay token no hay nada que leer
  if (token === null) {
    return 0
  }

  // separa el token en sus 3 partes
  const partes = token.split('.')
  if (partes.length !== 3) {
    return 0
  }

  try {
    // los datos vienen en "base64url", que usa - y _ en vez de + y /
    // atob solo entiende base64 normal, por eso primero se cambian esos caracteres
    const datosEnBase64 = partes[1].replaceAll('-', '+').replaceAll('_', '/')
    // atob convierte el base64 a texto y JSON.parse convierte ese texto a objeto
    const datos = JSON.parse(atob(datosEnBase64))
    return datos.exp || 0
  } catch {
    // si el texto no era un token valido se devuelve 0
    return 0
  }
}

// devuelve cuantos minutos le quedan al token (0 o menos si ya vencio)
export const minutosRestantesToken = (token) => {
  const vencimiento = obtenerVencimientoToken(token)
  // Date.now() da milisegundos, se divide por 1000 para tener segundos como exp
  const ahora = Date.now() / 1000
  const segundosRestantes = vencimiento - ahora
  return segundosRestantes / 60
}

// devuelve true si el token ya no sirve
export const tokenVencido = (token) => {
  return minutosRestantesToken(token) <= 0
}

// le manda al backend el token actual (que todavia sirve) y guarda el nuevo que devuelve
export async function renovarToken() {
  const response = await fetch(`${API}/api/v1/auth/renovar-token`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${obtenerToken()}` },
  })

  if (!response.ok) throw new Error('No se pudo renovar el token')

  const datos = await response.json()
  localStorage.setItem(claveToken, datos.token)
}

// se llama antes de cada peticion al backend y al abrir la app
// revisa cuanto le queda al token guardado y decide que hacer
export async function revisarToken() {
  const minutosRestantes = minutosRestantesToken(obtenerToken())

  // caso 1: no hay token o ya vencio
  // se pide el token de la ui; usarTokenUI tambien borra el usuario,
  // asi que si era un admin o vendedor su sesion termina y tiene que volver a entrar
  if (minutosRestantes <= 0) {
    await usarTokenUI()
    return
  }

  // caso 2: le quedan pocos minutos, se pide uno nuevo para que la sesion no se corte
  if (minutosRestantes < minutosParaRenovar) {
    try {
      await renovarToken()
    } catch {
      // si no se pudo renovar no pasa nada, se sigue usando el actual mientras dure
    }
  }

  // caso 3: todavia le queda tiempo, no se hace nada
}

// ---------------------------------------------------------------
// PETICIONES al backend con el token en la cabecera
// ---------------------------------------------------------------

// cuando el backend responde con error lee el mensaje que manda en "detail"
// ejemplo: { "detail": "Ya existe un usuario con ese correo" }
// si no trae un mensaje de texto se usa el mensaje por defecto
async function leerMensajeDeError(response, mensajePorDefecto) {
  try {
    const datos = await response.json()
    if (typeof datos.detail === 'string') {
      return datos.detail
    }
  } catch {
    // la respuesta no tenia json, se usa el mensaje por defecto
  }
  return mensajePorDefecto
}

// hace un get a una ruta del backend mandando el token en la cabecera
export async function obtenerConToken(ruta) {
  // antes de pedir algo se revisa que el token siga sirviendo
  await revisarToken()

  const response = await fetch(`${API}${ruta}`, {
    headers: { Authorization: `Bearer ${obtenerToken()}` },
  })

  if (!response.ok) throw new Error(`Error consultando ${ruta}`)
  return response.json()
}

// manda datos a una ruta del backend con el token en la cabecera
// metodo puede ser 'POST' (crear) o 'PUT' (editar), por defecto es POST
export async function enviarConToken(ruta, datos, metodo = 'POST') {
  await revisarToken()

  const response = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${obtenerToken()}`,
    },
    body: JSON.stringify(datos),
  })

  if (!response.ok) {
    throw new Error(await leerMensajeDeError(response, `Error enviando a ${ruta}`))
  }
  return response.json()
}

// hace un delete a una ruta del backend con el token en la cabecera
// no devuelve datos porque el backend responde sin contenido (204)
export async function eliminarConToken(ruta) {
  await revisarToken()

  const response = await fetch(`${API}${ruta}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${obtenerToken()}` },
  })

  if (!response.ok) {
    throw new Error(await leerMensajeDeError(response, `Error eliminando ${ruta}`))
  }
}

// ---------------------------------------------------------------
// SESION del admin o vendedor
// ---------------------------------------------------------------

// devuelve el token que se esta usando ahora
export const obtenerToken = () => localStorage.getItem(claveToken)

// devuelve el usuario que inicio sesion o null si no hay nadie
export const obtenerUsuarioActual = () => JSON.parse(localStorage.getItem(claveUsuario))

// devuelve el usuario solo si su sesion sigue vigente, si no devuelve null
// la usa RutaProtegida para decidir si deja entrar a una pagina
export const obtenerSesionActiva = () => {
  const usuario = obtenerUsuarioActual()

  // nadie inicio sesion
  if (usuario === null) {
    return null
  }

  // alguien inicio sesion pero su token ya vencio
  if (tokenVencido(obtenerToken())) {
    return null
  }

  return usuario
}

// inicia sesion con la cuenta de la ui y guarda ese token
// se usa al abrir la app sin sesion, cuando la sesion vence y al cerrar sesion
export async function usarTokenUI() {
  const datos = await iniciarSesion(correoUI, contrasenaUI)
  localStorage.setItem(claveToken, datos.token)
  localStorage.removeItem(claveUsuario)
  // la lista de usuarios solo la puede ver el admin, por eso se borra al cerrar su sesion
  localStorage.removeItem('usuariosLiry')
}

// guarda el token del admin o vendedor en vez del token de la ui
// como queda en el localstorage, la sesion sigue activa aunque se recargue la pagina
export const guardarSesion = (usuario) => {
  localStorage.setItem(claveToken, usuario.token)
  localStorage.setItem(claveUsuario, JSON.stringify(usuario))
}
