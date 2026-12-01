import { eliminarConToken, enviarConToken, obtenerConToken } from './api'

// pide al backend la lista de citas agendadas
export const obtenerHorasAgendadas = () => obtenerConToken('/api/v1/citas')

// manda una cita nueva al backend y devuelve la cita guardada con su id
export const guardarHoraAgendada = (nuevaCita) => enviarConToken('/api/v1/citas', nuevaCita)

// le pide al backend que borre la cita con ese id (solo funciona con el token del admin)
export const eliminarHoraAgendada = (id) => eliminarConToken(`/api/v1/citas/${id}`)
