// Crea un token falso con la misma forma que un jwt: cabecera.datos.firma
// Solo sirve para los tests: la firma es inventada, pero la parte de los datos
// trae "exp" (cuando vence), que es lo unico que lee el frontend.
// minutosDeVida: cuantos minutos faltan para que venza (negativo = ya vencio)
export const crearTokenDePrueba = (minutosDeVida) => {
  // hora actual en segundos
  const ahora = Math.floor(Date.now() / 1000)
  // momento en que vence el token, en segundos
  const exp = ahora + minutosDeVida * 60

  // btoa convierte el texto a base64, igual que viene en un token real
  const datos = btoa(JSON.stringify({ exp: exp }))

  return `cabecera.${datos}.firma`
}
