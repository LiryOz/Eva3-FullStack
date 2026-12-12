import { useState } from 'react'
import Header from '../components/header'
import HeaderAdmin from '../components/headerAdmin'
import HeaderVendedor from '../components/headerVendedor'
import Footer from '../components/footer'
import { obtenerSesionActiva } from '../services/api'

// --- contenido del manual ---
// cada manual es una lista de temas, y cada tema tiene un titulo y sus pasos
// asi para cambiar el texto del manual solo hay que editar estas listas

const manualCliente = [
  {
    titulo: 'Ver los productos',
    pasos: [
      'Presiona "Tienda" en el menú o "Conoce la tienda" en el banner de inicio.',
      'Cada tarjeta muestra la imagen, el nombre, la descripción y el precio del producto.',
    ],
  },
  {
    titulo: 'Agregar productos al carrito',
    pasos: [
      'Presiona "Agregar al carrito" en el producto que quieres.',
      'Si lo agregas otra vez se suma una unidad.',
      'El número al lado de "Carrito" en el menú muestra cuántas unidades llevas.',
      'El carrito queda guardado en tu navegador aunque recargues la página.',
    ],
  },
  {
    titulo: 'Revisar el carrito',
    pasos: [
      'Presiona "Carrito" en el menú.',
      'Cambia la cantidad de un producto escribiendo un número nuevo (mínimo 1).',
      'Presiona "Quitar" para sacar un producto. Abajo se ve el total de la compra.',
    ],
  },
  {
    titulo: 'Pagar con Webpay',
    pasos: [
      'En el carrito completa nombre, correo, teléfono y tipo de entrega.',
      'Si eliges "Envío a domicilio" escribe también la dirección.',
      'Presiona "Pagar con Webpay" y completa el pago en la página de Webpay.',
      'Es un ambiente de pruebas: usa la tarjeta VISA 4051 8856 0044 6623, CVV 123, y en el banco RUT 11.111.111-1 con clave 123.',
      'Al volver verás el comprobante. Si el pago se rechaza o lo cancelas, tus productos siguen en el carrito.',
    ],
  },
  {
    titulo: 'Agendar una hora',
    pasos: [
      'Presiona "Agendar hora" en el banner de inicio o en el pie de la página.',
      'Escribe tu nombre, el nombre de tu mascota y elige su especie.',
      'Elige una fecha desde hoy en adelante. El motivo es opcional.',
      'Presiona "Solicitar hora". Verás un aviso cuando la hora quede guardada.',
    ],
  },
]

const manualAdmin = [
  {
    titulo: 'Iniciar y cerrar sesión',
    pasos: [
      'Presiona "Iniciar Sesión" en el menú y escribe tu correo y contraseña.',
      'Las cuentas de prueba aparecen en el recuadro "Usuarios de prueba" de esa pantalla.',
      'La sesión dura 30 minutos y se renueva sola mientras uses el sistema.',
      'Para salir presiona "Cerrar Sesión".',
    ],
  },
  {
    titulo: 'Panel de administración',
    pasos: [
      'Presiona "Inicio Admin" para ver cuántos usuarios y cuántas horas agendadas hay.',
    ],
  },
  {
    titulo: 'Crear un usuario',
    pasos: [
      'Presiona "Gestionar Usuarios" y luego "+ Crear usuario".',
      'Completa nombre, correo y contraseña (mínimo 4 caracteres). El apellido es opcional.',
      'Elige el rol (Vendedor o Admin) y el estado (Activo o Inactivo).',
      'Presiona "Guardar". El correo no se puede repetir.',
    ],
  },
  {
    titulo: 'Editar un usuario',
    pasos: [
      'Presiona "Editar" en la fila del usuario.',
      'Cambia los datos. Si dejas la contraseña vacía se mantiene la anterior.',
      'Marca el estado "Inactivo" para que esa persona ya no pueda iniciar sesión.',
      'Presiona "Guardar", o "Cancelar" para salir sin cambios.',
    ],
  },
  {
    titulo: 'Eliminar un usuario',
    pasos: [
      'Presiona "Eliminar" en la fila del usuario y confirma con "Aceptar".',
      'No puedes eliminar tu propia cuenta: ese botón aparece desactivado.',
    ],
  },
  {
    titulo: 'Gestionar citas',
    pasos: [
      'Presiona "Gestionar Citas" para ver las horas que pidieron los clientes.',
      'Presiona "Eliminar cita" y confirma para borrar una cita.',
    ],
  },
  {
    titulo: 'Gestionar productos',
    pasos: [
      'El administrador también puede usar la página de productos del vendedor.',
      'Escribe /vendedor al final de la dirección del sitio y sigue la ayuda del vendedor.',
    ],
  },
]

const manualVendedor = [
  {
    titulo: 'Iniciar y cerrar sesión',
    pasos: [
      'Presiona "Iniciar Sesión" en el menú y escribe tu correo y contraseña.',
      'Al entrar verás la página "Productos". Para salir presiona "Cerrar Sesión".',
    ],
  },
  {
    titulo: 'Agregar un producto',
    pasos: [
      'Presiona "Agregar producto".',
      'Escribe nombre, descripción y precio en pesos, sin puntos (ejemplo: 9990).',
      'La ruta de imagen es opcional: si la dejas vacía se usa el logo.',
      'Presiona "Guardar". El producto aparece en la tabla y en la tienda.',
    ],
  },
  {
    titulo: 'Editar un producto',
    pasos: [
      'Presiona "Editar" en la fila del producto, cambia los datos y presiona "Guardar".',
      'Presiona "Cancelar" para salir sin guardar.',
    ],
  },
  {
    titulo: 'Eliminar un producto',
    pasos: [
      'Presiona "Eliminar" en la fila del producto y confirma con "Aceptar".',
      'Esta acción no se puede deshacer.',
    ],
  },
]

// pestañas del manual: id, texto del boton y contenido
const pestanas = [
  { id: 'cliente', texto: 'Clientes', temas: manualCliente },
  { id: 'admin', texto: 'Administrador', temas: manualAdmin },
  { id: 'vendedor', texto: 'Vendedor', temas: manualVendedor },
]

// elige la pestaña que se abre primero segun quien inicio sesion
const pestanaInicial = (usuario) => {
  if (usuario !== null && usuario.rol === 'admin') {
    return 'admin'
  }
  if (usuario !== null && usuario.rol === 'vendedor') {
    return 'vendedor'
  }
  return 'cliente'
}

// Muestra el manual de usuario que se abre con el boton "?" del menu
const Ayuda = () => {
  const usuario = obtenerSesionActiva()
  // guarda el id de la pestaña que se esta viendo
  const [pestanaActiva, setPestanaActiva] = useState(pestanaInicial(usuario))

  // cada usuario ve su propio menu arriba
  let encabezado = <Header />
  if (usuario !== null && usuario.rol === 'admin') {
    encabezado = <HeaderAdmin />
  } else if (usuario !== null && usuario.rol === 'vendedor') {
    encabezado = <HeaderVendedor />
  }

  // busca los temas de la pestaña activa
  let temas = manualCliente
  for (const pestana of pestanas) {
    if (pestana.id === pestanaActiva) {
      temas = pestana.temas
    }
  }

  return (
    <>
      {encabezado}
      <main className="container py-5">
        <p className="text-primary fw-semibold mb-1">AYUDA</p>
        <h1 className="fw-bold mb-2">Manual de usuario</h1>
        <p className="text-muted">Elige tu tipo de usuario para ver cómo usar la página.</p>

        {/* botones para cambiar de manual */}
        <div className="btn-group mb-4" role="group" aria-label="Tipo de usuario">
          {pestanas.map((pestana) => (
            <button
              key={pestana.id}
              type="button"
              className={pestana.id === pestanaActiva ? 'btn btn-primary' : 'btn btn-outline-primary'}
              aria-pressed={pestana.id === pestanaActiva}
              onClick={() => setPestanaActiva(pestana.id)}
            >
              {pestana.texto}
            </button>
          ))}
        </div>

        {/* una tarjeta por cada tema con sus pasos numerados */}
        <div className="row g-4">
          {temas.map((tema) => (
            <div className="col-md-6" key={tema.titulo}>
              <section className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <h2 className="h5">{tema.titulo}</h2>
                  <ol className="mb-0">
                    {tema.pasos.map((paso) => (
                      <li key={paso}>{paso}</li>
                    ))}
                  </ol>
                </div>
              </section>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Ayuda
