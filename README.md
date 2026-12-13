# 🐈 Veterinaria Liry - Frontend (UI)

Aplicación web (SPA) de una veterinaria con tienda online, pago con **Webpay**, agenda de horas y paneles para el **administrador** y el **vendedor**. Está hecha con **React + Vite** y se conecta a una **API REST hecha con FastAPI**, que guarda los datos en **MongoDB Atlas**.

| | Enlace |
|---|---|
| Sitio publicado (Render) | **[completar con la URL del frontend en Render]** |
| API (backend) | https://liry-backend.onrender.com |
| Documentación de la API (Swagger) | https://liry-backend.onrender.com/docs |
| Repositorio del backend | https://github.com/LiryOz/backend-fastapi |

> ⏳ El plan gratuito de Render apaga el backend cuando nadie lo usa. La primera visita del día puede tardar cerca de un minuto en mostrar los productos.

---

## 🚀 Cómo levantar la app en local

### Requisitos
- **Node.js 20.19+ o 22.12+** y **npm**.
- El **backend** corriendo (ver su README). Sin backend la página se muestra, pero sin productos y sin poder iniciar sesión.
- Conexión a internet (Bootstrap se carga desde un CDN en `index.html`).

### Pasos
```bash
# 1. Instalar dependencias (solo la primera vez)
npm install

# 2. Crear el archivo .env copiando .env.example y completar los datos (ver abajo)

# 3. Levantar el servidor de desarrollo
npm run dev
```
Luego abre **http://localhost:3000**. Se usa el puerto 3000 porque es el que el backend acepta por CORS.

### Variables de entorno (`.env`)

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `VITE_API_URL` | Dirección del backend | `http://127.0.0.1:8000` (local) o `https://liry-backend.onrender.com` |
| `VITE_CORREO_UI` | Correo de la cuenta técnica de la UI | `ui@liry.cl` |
| `VITE_CONTRASENA_UI` | Contraseña de la cuenta técnica de la UI | (ver el `.env` del equipo) |

La cuenta técnica de la UI sirve para pedir un token cuando nadie ha iniciado sesión. Con ese token el visitante puede ver productos, agendar horas y pagar. En Render estas variables se configuran en **Environment** del sitio estático.

### Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Genera la versión final en la carpeta `dist/` |
| `npm run preview` | Muestra la versión de `dist/` en local |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta los tests con Vitest |
| `npm run test:coverage` | Ejecuta los tests y genera el reporte de cobertura (texto y HTML en `coverage/`) |

### Usuarios de prueba

Las dos primeras cuentas aparecen en la pantalla de inicio de sesión, con los botones **Usar Admin** y **Usar Vendedor** que rellenan el formulario.

| Rol | Correo | Contraseña | Estado |
|---|---|---|---|
| Administrador | `admin@liry.cl` | `H0clFnDwxx31Q35VhXbq` | Activo |
| Vendedor | `vendedor1@liry.cl` | `mxXKNfKpHLHf6He5T1EF` | Activo |
| Vendedor | `vendedor2@liry.cl` | `WuFW9PXtLtrZvY78tfwJ` | Inactivo (no puede entrar) |
| Administrador | `admin2@liry.cl` | `hMwNuMUn0BqPWZ3tHUpl` | Activo |
| Vendedor | `vendedor3@liry.cl` | `Vendedor3-Liry` | Activo |
| Administrador | `admin3@liry.cl` | `Admin3-Liry` | Activo |
| Vendedor | `vendedor4@liry.cl` | `Vendedor4-Liry` | Activo |

> Son datos de prueba de un proyecto de estudiantes.

### Tarjetas de prueba de Webpay

| Tarjeta | Número | CVV | Resultado |
|---|---|---|---|
| VISA | `4051 8856 0044 6623` | `123` | Pago aprobado |
| Mastercard | `5186 0595 5959 0568` | `123` | Pago rechazado |

Cuando Webpay pida autenticación del banco: RUT `11.111.111-1`, clave `123`.

---

## 🛠️ Herramientas y tecnologías

| Herramienta | Uso |
|---|---|
| **React 19** | Librería de interfaz (componentes, `useState`, `useEffect`, `useRef`) |
| **React Router 8** | Navegación entre páginas sin recargar (`BrowserRouter`, `Routes`, `NavLink`, `useNavigate`) |
| **Vite 8** | Servidor de desarrollo y empaquetado |
| **Bootstrap 5.3** (CDN) | Estilos, grilla, tarjetas, tablas y formularios |
| **fetch + JWT** | Llamadas a la API con el token en la cabecera `Authorization: Bearer <token>` |
| **localStorage** | Guarda el carrito, el token, la sesión y copias de productos y usuarios |
| **Vitest + Testing Library** | Tests de páginas, componentes y servicios |
| **@vitest/coverage-v8** | Reporte de cobertura de tests |
| **ESLint 10** | Análisis estático del código |
| **Render** | Publicación como sitio estático (`render.yaml`) |

---

## 🖥️ La interfaz (UI)

Todas las barras de navegación tienen a la derecha un botón redondo **?** que abre la ayuda (`/ayuda`). En celular el menú se abre con el botón ☰.

### 1. Cliente (público)
| Ruta | Página | Qué muestra |
|---|---|---|
| `/` | **Inicio** | Banner con video y botones a Tienda / Agendar hora, tres tarjetas de servicios y los 3 primeros productos como destacados |
| `/tienda` | **Tienda** | Catálogo completo en tarjetas con botón "🛒 Agregar al carrito" |
| `/carrito` | **Carrito** | Tabla con cantidades editables, subtotales y total. Debajo, datos de compra (nombre, correo, teléfono, entrega y dirección) y botón **Pagar con Webpay** |
| `/compraRealizada` | **Resultado del pago** | Página a la que vuelve Webpay: muestra el comprobante o el motivo por el que no se pagó |
| `/agendarHora` | **Agendar hora** | Formulario con datos del tutor, del paciente y de la consulta (fecha desde hoy en adelante y motivo opcional) |
| `/login` | **Iniciar sesión** | Correo y contraseña, con las cuentas de prueba y los botones **Usar Admin** / **Usar Vendedor**. Distingue "Credenciales incorrectas" de "No se pudo conectar con el servidor" |
| `/ayuda` | **Manual de usuario** | Pasos para cada tarea, con pestañas Clientes / Administrador / Vendedor. Se abre en la pestaña de quien tiene la sesión |

### 2. Administrador (rol `admin`)
| Ruta | Página | Qué muestra |
|---|---|---|
| `/admin` | **Panel admin** | Total de usuarios y de horas agendadas |
| `/usuarios` | **Gestionar usuarios** | Tabla con rol y estado de cada cuenta. Permite **crear, editar y eliminar** usuarios. El administrador no puede eliminar su propia cuenta |
| `/gestionarCitas` | **Gestionar citas** | Todas las citas agendadas, con opción de eliminarlas |
| `/vendedor` | **Gestión de productos** | El administrador también puede gestionar productos |

### 3. Vendedor (rol `vendedor`)
| Ruta | Página | Qué muestra |
|---|---|---|
| `/vendedor` | **Gestión de productos** | Tabla de productos con Editar / Eliminar y un formulario para agregar o editar (nombre, descripción, precio e imagen) |

Las páginas del administrador y del vendedor están protegidas con `RutaProtegida`: sin sesión llevan a `/login` y con otro rol llevan a la página de ese rol.

> La ruta `/test` muestra la página de ejemplo de la plantilla de Vite (`App.jsx`); no forma parte de la app.

---

## 📁 Estructura del proyecto

```
Eva2-FullStack/
├── index.html              # HTML base: carga Bootstrap (CDN) y monta React en #root
├── package.json            # Dependencias y scripts npm
├── vite.config.js          # Puerto 3000 y configuración de Vitest (jsdom, setup, cobertura)
├── eslint.config.js        # Reglas de ESLint
├── render.yaml             # Configuración para publicar en Render como sitio estático
├── .env.example            # Variables de entorno que hay que completar
├── public/                 # Imágenes, logo y video servidos desde "/"
└── src/
    ├── main.jsx            # Pide el token, carga los productos y define las rutas
    ├── index.css           # Estilos propios (banner, barra de navegación, botón ?, footer)
    ├── components/         # Piezas reutilizables de la UI
    ├── pages/              # Una página por ruta
    │   └── Admin/          # Páginas del administrador
    │       └── Vendedor/   # Página de gestión de productos
    ├── services/           # Llamadas a la API y datos en localStorage
    └── test/               # Tests con Vitest + Testing Library
```

---

## 📄 Qué hace cada archivo

### `src/components/`
| Archivo | Función |
|---|---|
| [barraNavegacion.jsx](src/components/barraNavegacion.jsx) | Barra común: logo, enlaces, botón de ayuda **?** y menú ☰ para celular |
| [header.jsx](src/components/header.jsx) | Barra del cliente (Inicio, Tienda, Iniciar Sesión, Carrito con contador) |
| [headerAdmin.jsx](src/components/headerAdmin.jsx) | Barra del administrador (Inicio Admin, Gestionar Usuarios, Gestionar Citas, Cerrar Sesión) |
| [headerVendedor.jsx](src/components/headerVendedor.jsx) | Barra del vendedor (Inicio Vendedor, Cerrar Sesión) |
| [rutaProtegida.jsx](src/components/rutaProtegida.jsx) | Muestra una página solo si la sesión tiene el rol permitido |
| [cargando.jsx](src/components/cargando.jsx) | Indicador de carga mientras se espera al backend |
| [tarjetaProducto.jsx](src/components/tarjetaProducto.jsx) | Tarjeta de un producto con precio en CLP y botón para agregar al carrito |
| [video.jsx](src/components/video.jsx) | Banner del inicio con video y botones |
| [footer.jsx](src/components/footer.jsx) | Pie de página con enlaces |

### `src/pages/`
| Archivo | Función |
|---|---|
| [inicio.jsx](src/pages/inicio.jsx) | Página principal: video, servicios y productos destacados |
| [tienda.jsx](src/pages/tienda.jsx) | Catálogo completo |
| [carrito.jsx](src/pages/carrito.jsx) | Carrito, datos de compra e inicio del pago con Webpay |
| [compraRealizada.jsx](src/pages/compraRealizada.jsx) | Confirma el pago con el backend y muestra el resultado |
| [agendarHora.jsx](src/pages/agendarHora.jsx) | Formulario para agendar una hora |
| [iniciarSesion.jsx](src/pages/iniciarSesion.jsx) | Inicio de sesión del personal |
| [ayuda.jsx](src/pages/ayuda.jsx) | Manual de usuario dentro de la página |
| [Admin/admin.jsx](src/pages/Admin/admin.jsx) | Panel con totales |
| [Admin/usuarios.jsx](src/pages/Admin/usuarios.jsx) | Crear, editar y eliminar usuarios |
| [Admin/gestionarCitas.jsx](src/pages/Admin/gestionarCitas.jsx) | Ver y eliminar citas |
| [Admin/Vendedor/vendedor.jsx](src/pages/Admin/Vendedor/vendedor.jsx) | Crear, editar y eliminar productos |

### `src/services/`
| Archivo | Clave en localStorage | Qué hace |
|---|---|---|
| [api.js](src/services/api.js) | `tokenLiry`, `usuarioLiry` | Inicia sesión, guarda la sesión, revisa y renueva el token, y hace las llamadas `GET`, `POST`, `PUT` y `DELETE` con el token |
| [productos.js](src/services/productos.js) | `productosLiry` | Trae, crea, edita y elimina productos (`/api/v1/productos`) |
| [usuarios.js](src/services/usuarios.js) | `usuariosLiry` | Trae, crea, edita y elimina usuarios (`/api/v1/usuarios`) y guarda la última lista |
| [horaAgendada.js](src/services/horaAgendada.js) | — | Trae, crea y elimina citas (`/api/v1/citas`) |
| [compras.js](src/services/compras.js) | — | Pide el link de pago y confirma el pago (`/api/v1/compras`) |
| [carrito.js](src/services/carrito.js) | `carritoLiry` | Agrega, cambia cantidad, quita y vacía el carrito. Avisa los cambios con el evento `carritoActualizado` |

---

## 🔄 Flujo de datos

```
Página (pages/)  ──►  Servicio (services/)  ──►  API FastAPI  ──►  MongoDB Atlas
      ▲                       │
      └──── useState ◄────────┘   (algunos datos también se guardan en localStorage)
```

1. Al abrir la app, `main.jsx` revisa el token guardado. Si no hay token o venció, pide el de la cuenta UI. Si le quedan menos de 5 minutos, lo renueva.
2. Las páginas llaman a funciones de `services/`, que envían la petición a la API con el token.
3. La API valida el token y el rol, y lee o guarda los datos en MongoDB.
4. La página guarda la respuesta en `useState` y React vuelve a dibujar la tabla o la lista.
5. Cuando un administrador o vendedor inicia sesión, su token reemplaza al de la cuenta UI. Al cerrar sesión se vuelve al token de la UI.

---

## ✅ Tests y cobertura

Hay tests para las páginas, los componentes y los servicios en `src/test/`. Para ver la cobertura:

```bash
npm run test:coverage
```

El reporte HTML queda en `coverage/index.html`. La cobertura supera el 80 % exigido (alrededor de 98 % de líneas en la última medición).
