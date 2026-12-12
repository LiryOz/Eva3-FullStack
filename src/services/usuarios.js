import { eliminarConToken, enviarConToken, obtenerConToken } from './api'

// ruta del backend para los usuarios (solo la puede usar el admin)
const rutaUsuarios = '/api/v1/usuarios'

// nombre de la etiqueta con la que se guardan los usuarios en el localstorage
const claveUsuarios = 'usuariosLiry'

// --- localstorage ---

// devuelve la lista de usuarios guardada en el localstorage
// sirve para mostrar la ultima lista conocida si el backend no responde
export const obtenerUsuariosGuardados = () => {
  const datosGuardados = localStorage.getItem(claveUsuarios)

  // si todavia no hay usuarios guardados devuelve una lista vacia
  if (datosGuardados === null) {
    return []
  }

  // convierte el texto guardado de vuelta a una lista
  return JSON.parse(datosGuardados)
}

// guarda la lista de usuarios en el localstorage
export const guardarUsuarios = (lista) => {
  localStorage.setItem(claveUsuarios, JSON.stringify(lista))
}

// --- backend ---

// pide al backend la lista de usuarios, la guarda en el localstorage y la devuelve
export const obtenerUsuarios = async () => {
  const lista = await obtenerConToken(rutaUsuarios)
  guardarUsuarios(lista)
  return lista
}

// despues de cada cambio se vuelve a pedir la lista al backend
// asi el localstorage y la tabla quedan con los datos actualizados

// manda un usuario nuevo al backend (POST) y devuelve la lista nueva
export const crearUsuario = async (usuario) => {
  await enviarConToken(rutaUsuarios, usuario)
  return obtenerUsuarios()
}

// manda los datos nuevos del usuario con ese id (PUT) y devuelve la lista nueva
export const editarUsuario = async (id, usuario) => {
  await enviarConToken(`${rutaUsuarios}/${id}`, usuario, 'PUT')
  return obtenerUsuarios()
}

// le pide al backend que borre el usuario con ese id (DELETE) y devuelve la lista nueva
export const eliminarUsuario = async (id) => {
  await eliminarConToken(`${rutaUsuarios}/${id}`)
  return obtenerUsuarios()
}
