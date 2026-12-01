import { useEffect, useState } from 'react'
import HeaderAdmin from '../../components/headerAdmin'
import Footer from '../../components/footer'
import Cargando from '../../components/cargando'
import { eliminarHoraAgendada, obtenerHorasAgendadas } from '../../services/horaAgendada'

// Muestra la lista de citas para que el administrador pueda eliminarlas
const GestionarCitas = () => {
  // Guarda las citas que se ven en la tabla
  const [citas, setCitas] = useState([])
  // indica si todavia se esta esperando al backend
  const [cargando, setCargando] = useState(true)

  // pide las citas al backend una vez cuando se abre la pagina
  useEffect(() => {
    obtenerHorasAgendadas()
      .then((lista) => setCitas(lista))
      .catch(() => window.alert('No se pudieron cargar las citas'))
      // finally se ejecuta siempre, haya salido bien o mal
      .finally(() => setCargando(false))
  }, [])

  // Elimina la cita en el backend y despues la quita de la tabla
  const eliminarCita = async (id) => {
    // Pregunta antes de borrar, si se aprieta cancelar no hace nada
    if (!window.confirm('¿Estás seguro de eliminar esta cita?')) {
      return
    }

    try {
      await eliminarHoraAgendada(id)

      // arma una lista nueva con todas las citas menos la eliminada
      const citasRestantes = []
      for (const cita of citas) {
        if (cita.id !== id) {
          citasRestantes.push(cita)
        }
      }
      setCitas(citasRestantes)
      window.alert('Cita eliminada')
    } catch {
      window.alert('No se pudo eliminar la cita')
    }
  }

  return (
    <>
      <HeaderAdmin />
      <main className="container py-5">
        <h1 className="mb-4">Gestionar citas</h1>

        {/* Mientras carga se ve el spinner. Si no hay citas muestra un mensaje, si hay muestra la tabla */}
        {cargando ? (
          <Cargando />
        ) : citas.length === 0 ? (
          <p className="text-muted">No hay citas agendadas</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tutor</th>
                  <th>Paciente</th>
                  <th>Especie</th>
                  <th>Motivo</th>
                  <th>Accion</th>
                </tr>
              </thead>
              <tbody>
                {/* Crea una fila por cada cita */}
                {citas.map((cita) => (
                  <tr key={cita.id}>
                    <td>{cita.fechaCita}</td>
                    <td>{cita.nombreDueño}</td>
                    <td>{cita.nombrePaciente}</td>
                    <td>{cita.especiePaciente}</td>
                    <td>{cita.motivo}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        type="button"
                        onClick={() => eliminarCita(cita.id)}
                      >
                        Eliminar cita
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

export default GestionarCitas
