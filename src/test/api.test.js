import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  eliminarConToken,
  enviarConToken,
  guardarSesion,
  iniciarSesion,
  minutosRestantesToken,
  obtenerConToken,
  obtenerSesionActiva,
  obtenerToken,
  obtenerUsuarioActual,
  obtenerVencimientoToken,
  revisarToken,
  tokenVencido,
} from '../services/api'
import { crearTokenDePrueba } from './tokenDePrueba'

// agrupa los tests del manejo del token y de la sesion
describe('servicio api (token y sesion)', () => {
  // antes de cada test
  beforeEach(() => {
    // borra el token y el usuario que haya dejado el test anterior
    localStorage.clear()
    // reemplaza fetch por una funcion falsa para no llamar al backend de verdad
    vi.stubGlobal('fetch', vi.fn())
  })

  // despues de cada test se devuelve el fetch original
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // --- iniciar sesion ---

  it('iniciarSesion devuelve el usuario cuando los datos son correctos', async () => {
    fetch.mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve({ id: 1, rol: 'admin' }) })

    const usuario = await iniciarSesion('admin@liry.cl', 'clave')

    expect(usuario.rol).toBe('admin')
  })

  it('iniciarSesion avisa credenciales incorrectas cuando el backend responde 401', async () => {
    fetch.mockResolvedValue({ ok: false, status: 401 })

    await expect(iniciarSesion('admin@liry.cl', 'mala')).rejects.toThrow('Credenciales incorrectas')
  })

  it('iniciarSesion da otro error si el servidor falla', async () => {
    fetch.mockResolvedValue({ ok: false, status: 500 })

    await expect(iniciarSesion('admin@liry.cl', 'clave')).rejects.toThrow('No se pudo iniciar sesión')
  })

  // --- leer el token ---

  it('lee la fecha de vencimiento que viene dentro del token', () => {
    const token = crearTokenDePrueba(10)
    const vencimiento = obtenerVencimientoToken(token)

    // el vencimiento tiene que ser un numero mayor que la hora actual
    expect(vencimiento).toBeGreaterThan(Date.now() / 1000)
  })

  it('devuelve 0 si no hay token o si el token esta roto', () => {
    expect(obtenerVencimientoToken(null)).toBe(0)
    expect(obtenerVencimientoToken('texto-sin-puntos')).toBe(0)
    expect(obtenerVencimientoToken('a.esto-no-es-base64.c')).toBe(0)
  })

  it('calcula los minutos que le quedan al token', () => {
    const token = crearTokenDePrueba(10)
    const minutos = minutosRestantesToken(token)

    // deberian quedar casi 10 minutos
    expect(minutos).toBeGreaterThan(9)
    expect(minutos).toBeLessThanOrEqual(10)
  })

  it('sabe si un token esta vencido o no', () => {
    expect(tokenVencido(crearTokenDePrueba(-1))).toBe(true)
    expect(tokenVencido(crearTokenDePrueba(10))).toBe(false)
  })

  // --- sesion ---

  it('guarda la sesion para que siga activa al recargar la pagina', () => {
    guardarSesion({ id: 1, nombre: 'Admin', rol: 'admin', token: crearTokenDePrueba(30) })

    // lo guardado sigue en el localstorage, que no se borra al recargar
    expect(obtenerUsuarioActual().rol).toBe('admin')
    expect(obtenerSesionActiva().rol).toBe('admin')
  })

  it('no hay sesion activa si nadie inicio sesion', () => {
    expect(obtenerSesionActiva()).toBeNull()
  })

  it('no hay sesion activa si el token ya vencio', () => {
    guardarSesion({ id: 1, nombre: 'Admin', rol: 'admin', token: crearTokenDePrueba(-1) })
    expect(obtenerSesionActiva()).toBeNull()
  })

  // --- revisarToken ---

  it('no hace nada si al token todavia le queda tiempo', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))

    await revisarToken()

    // no tuvo que llamar al backend
    expect(fetch).not.toHaveBeenCalled()
  })

  it('renueva el token cuando le quedan menos de 5 minutos', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(2))
    // el backend falso responde con un token nuevo
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ token: 'token-nuevo' }) })

    await revisarToken()

    // revisa que llamo a la ruta de renovar
    const urlLlamada = fetch.mock.calls[0][0]
    expect(urlLlamada).toContain('/api/v1/auth/renovar-token')
    // y que guardo el token nuevo
    expect(obtenerToken()).toBe('token-nuevo')
  })

  it('sigue con el token actual si no se pudo renovar', async () => {
    const tokenActual = crearTokenDePrueba(2)
    localStorage.setItem('tokenLiry', tokenActual)
    // el backend falso responde con error
    fetch.mockResolvedValue({ ok: false })

    await revisarToken()

    expect(obtenerToken()).toBe(tokenActual)
  })

  it('cierra la sesion y usa el token de la ui cuando el token vencio', async () => {
    guardarSesion({ id: 1, nombre: 'Admin', rol: 'admin', token: crearTokenDePrueba(-1) })
    // el backend falso responde al login de la ui
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ token: 'token-ui' }) })

    await revisarToken()

    // pidio el token de la ui con el login
    const urlLlamada = fetch.mock.calls[0][0]
    expect(urlLlamada).toContain('/api/v1/auth/iniciar-sesion')
    // guardo el token de la ui y borro al admin
    expect(obtenerToken()).toBe('token-ui')
    expect(obtenerUsuarioActual()).toBeNull()
  })

  it('al cerrar la sesion borra la lista de usuarios guardada', async () => {
    guardarSesion({ id: 1, nombre: 'Admin', rol: 'admin', token: crearTokenDePrueba(-1) })
    localStorage.setItem('usuariosLiry', '[{"id":1}]')
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ token: 'token-ui' }) })

    await revisarToken()

    expect(localStorage.getItem('usuariosLiry')).toBeNull()
  })

  // --- peticiones con token ---

  it('obtenerConToken manda el token en la cabecera Authorization', async () => {
    const token = crearTokenDePrueba(20)
    localStorage.setItem('tokenLiry', token)
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve([]) })

    await obtenerConToken('/api/v1/productos')

    // el segundo dato que recibe fetch son las opciones, ahi van las cabeceras
    const opciones = fetch.mock.calls[0][1]
    expect(opciones.headers.Authorization).toBe(`Bearer ${token}`)
  })

  it('obtenerConToken lanza un error si el backend responde con error', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))
    fetch.mockResolvedValue({ ok: false })

    await expect(obtenerConToken('/api/v1/usuarios')).rejects.toThrow()
  })

  it('enviarConToken manda los datos con el metodo indicado', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ id: 1 }) })

    await enviarConToken('/api/v1/productos/1', { nombre: 'Collar' }, 'PUT')

    const opciones = fetch.mock.calls[0][1]
    expect(opciones.method).toBe('PUT')
    expect(opciones.body).toBe(JSON.stringify({ nombre: 'Collar' }))
  })

  it('eliminarConToken hace un DELETE y falla si el backend da error', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))
    fetch.mockResolvedValue({ ok: false })

    await expect(eliminarConToken('/api/v1/citas/1')).rejects.toThrow()

    const opciones = fetch.mock.calls[0][1]
    expect(opciones.method).toBe('DELETE')
  })

  it('enviarConToken usa el mensaje de error que manda el backend', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))
    // el backend responde 400 con un detail de texto
    fetch.mockResolvedValue({ ok: false, json: () => Promise.resolve({ detail: 'Ya existe un usuario con ese correo' }) })

    await expect(enviarConToken('/api/v1/usuarios', {})).rejects.toThrow('Ya existe un usuario con ese correo')
  })

  it('eliminarConToken usa el mensaje del backend y si no hay usa uno por defecto', async () => {
    localStorage.setItem('tokenLiry', crearTokenDePrueba(20))

    // con detail de texto
    fetch.mockResolvedValue({ ok: false, json: () => Promise.resolve({ detail: 'No puedes eliminar tu propia cuenta' }) })
    await expect(eliminarConToken('/api/v1/usuarios/1')).rejects.toThrow('No puedes eliminar tu propia cuenta')

    // con un detail que no es texto (asi responde fastapi cuando faltan datos)
    fetch.mockResolvedValue({ ok: false, json: () => Promise.resolve({ detail: [{ msg: 'campo requerido' }] }) })
    await expect(eliminarConToken('/api/v1/usuarios/1')).rejects.toThrow('Error eliminando /api/v1/usuarios/1')
  })
})
