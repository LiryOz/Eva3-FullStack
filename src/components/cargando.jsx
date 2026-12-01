// Muestra un circulo girando (spinner de bootstrap) con un texto
// Se usa mientras se espera la respuesta del backend
const Cargando = ({ texto = 'Cargando...' }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5" role="status">
      <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }} />
      <p className="text-muted mb-0">{texto}</p>
    </div>
  )
}

export default Cargando
