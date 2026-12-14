# hospital-MEAN-backnew · API REST (backend)

![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%206-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20Google%20Sign--In-000000?logo=jsonwebtokens&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Im%C3%A1genes-Cloudinary-3448C5?logo=cloudinary&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

Backend de la aplicación **hospital-MEAN (AdminPro)**: una API REST con **Node.js, Express y MongoDB** para gestionar **hospitales**, **médicos** y **usuarios**, con autenticación mediante **JWT**, **inicio de sesión con Google** y **subida de imágenes a Cloudinary**.

El frontend (Angular) vive en un repositorio aparte: [`jsersan/hospital-MEAN-frontnew`](https://github.com/jsersan/hospital-MEAN-frontnew). Este backend, además, puede servir un build compilado del frontend desde la carpeta `public/` (ver [Frontend incluido en `public/`](#frontend-incluido-en-public)).

---

## Índice

1. [Características](#características)
2. [Tecnologías](#tecnologías)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Requisitos previos](#requisitos-previos)
5. [Variables de entorno](#variables-de-entorno)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Conexión con el frontend y CORS](#conexión-con-el-frontend-y-cors)
8. [Autenticación y roles](#autenticación-y-roles)
9. [Referencia de la API](#referencia-de-la-api)
10. [Modelos de datos](#modelos-de-datos)
11. [Subida de imágenes (Cloudinary)](#subida-de-imágenes-cloudinary)
12. [Frontend incluido en `public/`](#frontend-incluido-en-public)
13. [Despliegue en Vercel](#despliegue-en-vercel)
14. [Seguridad: problemas conocidos](#seguridad-problemas-conocidos)
15. [Otros errores y limitaciones conocidos](#otros-errores-y-limitaciones-conocidos)
16. [Mejoras sugeridas](#mejoras-sugeridas)
17. [Solución de problemas](#solución-de-problemas)
18. [Autor y licencia](#autor-y-licencia)

---

## Características

- **CRUD** de hospitales, médicos y usuarios.
- **Login con email y contraseña** (contraseñas cifradas con bcrypt) y **login con Google** (verificación del `id_token` en el servidor).
- **JWT** con caducidad de 12 horas y endpoint de **renovación de token**.
- **Roles** `USER_ROLE` y `ADMIN_ROLE`, con permisos distintos por ruta.
- **Menú del frontend generado por el backend** según el rol del usuario.
- **Búsqueda global** y por colección (usuarios, hospitales, médicos).
- **Imágenes** de usuarios, hospitales y médicos almacenadas en **Cloudinary** (redimensionadas a un máximo de 500×500 px).
- Validación de entradas con **express-validator**.
- Endpoint **`/health`** para monitorización.
- Preparado para **Vercel** (`vercel.json`) y para ejecutarse como servidor Node tradicional.

## Tecnologías

| Tecnología / librería        | Versión (`package.json`) | Uso                                                    |
| ---------------------------- | ------------------------ | ------------------------------------------------------ |
| Node.js                      | `22.x` (`engines`)       | Entorno de ejecución                                   |
| Express                      | `^4.17.2`                | Servidor HTTP y rutas                                  |
| Mongoose                     | `^6.2.1`                 | ODM de MongoDB                                         |
| jsonwebtoken                 | `^8.5.1`                 | Generación y verificación de JWT                       |
| bcryptjs                     | `^2.4.3`                 | Cifrado de contraseñas                                 |
| google-auth-library          | `^7.14.0`                | Verificación del token de Google                       |
| express-validator            | `^6.14.0`                | Validación de datos de entrada                         |
| cors                         | `^2.8.5`                 | Política CORS                                          |
| dotenv                       | `^16.0.0`                | Variables de entorno desde `.env`                      |
| multer                       | `^2.0.2`                 | Recepción de ficheros (`multipart/form-data`)          |
| multer-storage-cloudinary    | `^4.0.0`                 | Almacenamiento de multer en Cloudinary                 |
| cloudinary                   | `^1.41.3`                | SDK de Cloudinary                                      |

## Estructura del proyecto

```
hospital-MEAN-backnew/
├── index.js                      # Punto de entrada: CORS, rutas, estáticos y SPA
├── package.json
├── vercel.json                   # Configuración de despliegue en Vercel
├── verificar-backend-pre-deploy.sh  # Script de comprobación previa al despliegue
├── config/
│   └── cloudinary.js             # Configuración de Cloudinary y del almacenamiento de multer
├── database/
│   └── config.js                 # Conexión a MongoDB (usa DB_CNN)
├── models/
│   ├── usuario.js
│   ├── hospital.js
│   └── medico.js
├── routes/                       # Definición de rutas y validaciones
│   ├── auth.js                   #   /api/login
│   ├── usuarios.js               #   /api/usuarios
│   ├── hospitales.js             #   /api/hospitales
│   ├── medicos.js                #   /api/medicos
│   ├── busquedas.js              #   /api/todo
│   └── uploads.js                #   /api/upload
├── controllers/                  # Lógica de cada recurso
├── middlewares/
│   ├── validar-jwt.js            # validarJWT, validarADMIN_ROLE, validarADMIN_ROLE_o_MismoUsuario
│   └── validar-campos.js         # Devuelve los errores de express-validator
├── helper/
│   ├── jwt.js                    # generarJWT (caduca en 12 h)
│   ├── google-verify.js          # Verificación del id_token de Google
│   ├── menu-frontend.js          # Menú según el rol
│   └── actualizar-imagen.js      # Gestión de imágenes en disco (heredada; no se usa)
├── public/                       # Build compilado del frontend Angular (se sirve como SPA)
└── uploads/                      # Imágenes locales de la versión anterior (no se usan)
```

## Requisitos previos

- **Node.js 22.x** (es lo que declara `engines` en `package.json`; Vercel lo usa para elegir la versión).
- **MongoDB**: una base local o un clúster de **MongoDB Atlas**.
- Una cuenta de **Cloudinary** (para las imágenes).
- Un **ID de cliente de Google OAuth** (para el login con Google), el mismo que use el frontend.

## Variables de entorno

El código lee estas variables (`process.env`). En local se cargan desde un fichero `.env` en la raíz (ignorado por Git).

| Variable                  | Obligatoria | Descripción                                                                     |
| ------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `DB_CNN`                  | Sí          | Cadena de conexión a MongoDB.                                                   |
| `JWT_SECRET`              | Sí          | Secreto con el que se firman y verifican los JWT.                               |
| `GOOGLE_ID`               | Sí (login Google) | ID de cliente de Google OAuth (se usa como `audience` al verificar el token). |
| `CLOUDINARY_CLOUD_NAME`   | Sí (imágenes) | Nombre de la cuenta (*cloud name*) de Cloudinary.                              |
| `CLOUDINARY_API_KEY`      | Sí (imágenes) | API key de Cloudinary.                                                         |
| `CLOUDINARY_API_SECRET`   | Sí (imágenes) | API secret de Cloudinary.                                                      |
| `PORT`                    | No          | Puerto del servidor. Por defecto, `3000`.                                       |

Ejemplo de `.env` (con valores ficticios):

```env
PORT=3000
DB_CNN=mongodb://localhost:27017/hospitaldb
JWT_SECRET=cambia-esto-por-una-cadena-larga-y-aleatoria
GOOGLE_ID=tu-id-de-cliente.apps.googleusercontent.com
CLOUDINARY_CLOUD_NAME=tu-cloud-name
CLOUDINARY_API_KEY=tu-api-key
CLOUDINARY_API_SECRET=tu-api-secret
```

> **Nunca subas el `.env` al repositorio** (ya está en `.gitignore`). En producción, define las variables en el panel de tu proveedor de hosting.
>
> El script `verificar-backend-pre-deploy.sh` comprueba también una variable `GOOGLE_SECRET`, pero el código no la utiliza. En cambio, no comprueba las de Cloudinary.

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/jsersan/hospital-MEAN-backnew.git
cd hospital-MEAN-backnew

# 2. Instalar dependencias
npm install

# 3. Crear el fichero .env (ver sección anterior)

# 4. Arrancar el servidor
npm start            # node index.js
```

El servidor queda en <http://localhost:3000>. Para comprobar que responde:

```bash
curl http://localhost:3000/health
# {"status":"OK","message":"Hospital MEAN Backend","timestamp":"..."}
```

### Modo desarrollo con recarga automática

El script `npm run start:dev` ejecuta `nodemon index.js`, pero **`nodemon` no figura entre las dependencias del proyecto**, así que falla con `nodemon: not found` si no lo tienes instalado de forma global. Opciones:

```bash
npm install --save-dev nodemon   # recomendado: añadirlo al proyecto
npm run start:dev

# o, sin instalar nada:
npx nodemon index.js
```

> Si la conexión a MongoDB falla (por ejemplo, porque falta `DB_CNN`), el servidor **sigue arrancando** y solo escribe el error en la consola; en ese caso las rutas que usan la base de datos no funcionarán. Comprueba siempre que aparece `DB online` en el log.

### Crear el primer administrador

No hay script de datos iniciales. Los usuarios nuevos se crean con rol `USER_ROLE`, así que el primer administrador se crea cambiando el rol directamente en la base de datos:

```js
// mongosh
db.usuarios.updateOne({ email: "tu@email.com" }, { $set: { role: "ADMIN_ROLE" } })
```

## Conexión con el frontend y CORS

El frontend ([`hospital-MEAN-frontnew`](https://github.com/jsersan/hospital-MEAN-frontnew)) define la URL de esta API en `src/environments/environment.ts` y `environment.prod.ts` con la propiedad `base_url`. En desarrollo apunta a `http://localhost:3000/api`, que coincide con el puerto por defecto de este backend.

La política CORS está en `index.js` y solo permite estos orígenes:

| Origen permitido                                |
| ----------------------------------------------- |
| `http://localhost:4200` y `http://127.0.0.1:4200` |
| `https://hospital-mean-backend.onrender.com`    |
| `http://txemaserrano.com` y `http://www.txemaserrano.com` |
| `https://txemaserrano.com` y `https://www.txemaserrano.com` |

Comportamiento comprobado:

- Una petición **con cabecera `Origin` que no esté en la lista** recibe un **error HTTP 500** (página de error de Express con el mensaje `No permitido por CORS: <origen>`), no un 403.
- Las peticiones **sin cabecera `Origin`** (curl, Postman, servidor a servidor) se permiten siempre.
- Se aceptan los métodos `GET, POST, PUT, DELETE, OPTIONS, PATCH` y las cabeceras `Origin, X-Requested-With, Content-Type, Accept, Authorization, x-token`.

**Para añadir un origen nuevo** (por ejemplo, otro dominio donde publiques el frontend), añádelo al array `allowedOrigins` de `index.js` y vuelve a desplegar.

## Autenticación y roles

### JWT

- El token se envía en la cabecera **`x-token`** (no en `Authorization`).
- Se firma con `JWT_SECRET`, lleva el `uid` del usuario y **caduca a las 12 horas**.
- `GET /api/login/renew` devuelve un token nuevo mientras el actual sea válido.

```bash
curl http://localhost:3000/api/hospitales/ID -H "x-token: <JWT>"
```

### Login con Google

El frontend envía el `id_token` de Google a `POST /api/login/google`. El backend lo verifica con `google-auth-library` usando `GOOGLE_ID` como audiencia, busca al usuario por email y, si no existe, lo crea con `google: true`, la imagen de Google y la contraseña de relleno `@@@` (que no es un hash válido, por lo que no sirve para entrar por la ruta de email/contraseña).

### Roles

| Rol          | Cómo se obtiene                                   | Qué puede hacer de más                                        |
| ------------ | ------------------------------------------------- | ------------------------------------------------------------- |
| `USER_ROLE`  | Valor por defecto                                 | Operaciones autenticadas sobre hospitales, médicos, búsquedas e imágenes |
| `ADMIN_ROLE` | Se asigna en la base de datos (ver arriba)        | Borrar usuarios, editar a cualquier usuario y ver «Usuarios» en el menú |

### Menú del frontend

Las respuestas de login y de renovación incluyen un `menu` generado por `helper/menu-frontend.js`:

- **Dashboard**: Main, Gráficas, rxjs, Promesas, ProgressBar.
- **Mantenimientos**: Hospitales, Médicos y, **solo para `ADMIN_ROLE`**, Usuarios.

## Referencia de la API

URL base: `http://localhost:3000/api` (en producción, la de tu despliegue).
Las respuestas JSON siguen el formato `{ "ok": true|false, ... }`. Los errores de validación devuelven **400** con `{ ok: false, errors: { campo: { msg, ... } } }`.

Leyenda de acceso: 🌐 público · 🔑 requiere `x-token` · 👑 requiere `ADMIN_ROLE` · 👤 admin **o** el propio usuario.

### Salud

| Método | Ruta       | Acceso | Descripción                                   |
| ------ | ---------- | ------ | --------------------------------------------- |
| GET    | `/health`  | 🌐     | Estado del servicio (fuera del prefijo `/api`). |

### Autenticación — `/api/login`

| Método | Ruta                 | Acceso | Body                         | Respuesta                                        |
| ------ | -------------------- | ------ | ---------------------------- | ------------------------------------------------ |
| POST   | `/api/login`         | 🌐     | `email`, `password`          | `{ ok, token, menu }`                            |
| POST   | `/api/login/google`  | 🌐     | `token` (id_token de Google) | `{ ok, msg, token, menu }`                       |
| GET    | `/api/login/renew`   | 🔑     | —                            | `{ ok, token, usuario, menu }`                   |

Errores de `POST /api/login`: **404** si el email no existe y **400** si la contraseña es incorrecta (ambos con el mensaje «Contraseña o email no válidos»).

```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ejemplo.com","password":"123456"}'
```

### Usuarios — `/api/usuarios`

| Método | Ruta                  | Acceso | Body                                   | Descripción                                                     |
| ------ | --------------------- | ------ | -------------------------------------- | --------------------------------------------------------------- |
| GET    | `/api/usuarios?desde=0` | 🔑   | —                                      | Lista paginada (**5 por página**). Devuelve `{ ok, usuarios, total }`. |
| POST   | `/api/usuarios`       | 🌐     | `nombre`, `email`, `password`          | Registro. Devuelve `{ ok, usuario, token }`.                    |
| PUT    | `/api/usuarios/:id`   | 👤     | `nombre`, `email`, `role`              | Actualiza al usuario. Los usuarios de Google no pueden cambiar su email. |
| DELETE | `/api/usuarios/:id`   | 👑     | —                                      | Elimina al usuario.                                             |

Notas: el email debe ser único; la contraseña **no** se puede cambiar con `PUT`; y la respuesta nunca incluye el campo `password` (el modelo lo elimina en `toJSON`). El `_id` se devuelve como `uid`.

### Hospitales — `/api/hospitales`

| Método | Ruta                    | Acceso | Body      | Descripción                                          |
| ------ | ----------------------- | ------ | --------- | ---------------------------------------------------- |
| GET    | `/api/hospitales`       | 🌐     | —         | Lista todos los hospitales (con `usuario.nombre` e `img`). |
| GET    | `/api/hospitales/:id`   | 🔑     | —         | Un hospital.                                         |
| POST   | `/api/hospitales`       | 🔑     | `nombre`  | Crea un hospital; guarda como `usuario` al autor.    |
| PUT    | `/api/hospitales/:id`   | 🔑     | `nombre`  | Actualiza; `usuario` pasa a ser quien edita.         |
| DELETE | `/api/hospitales/:id`   | 🔑     | —         | Elimina el hospital.                                 |

### Médicos — `/api/medicos`

| Método | Ruta                  | Acceso | Body                                     | Descripción                                          |
| ------ | --------------------- | ------ | ---------------------------------------- | ---------------------------------------------------- |
| GET    | `/api/medicos`        | 🔑     | —                                        | Lista todos (con `usuario` y `hospital` poblados).   |
| GET    | `/api/medicos/:id`    | 🔑     | —                                        | Un médico.                                           |
| POST   | `/api/medicos`        | 🔑     | `nombre`, `hospital` (ObjectId válido)   | Crea un médico.                                      |
| PUT    | `/api/medicos/:id`    | 🔑     | `nombre`, `hospital` (ObjectId válido)   | Actualiza; `usuario` pasa a ser quien edita.         |
| DELETE | `/api/medicos/:id`    | 🔑     | —                                        | Elimina el médico.                                   |

### Búsquedas — `/api/todo`

| Método | Ruta                                       | Acceso | Descripción                                                              |
| ------ | ------------------------------------------ | ------ | ------------------------------------------------------------------------ |
| GET    | `/api/todo/:busqueda`                      | 🔑     | Busca por `nombre` (sin distinguir mayúsculas) en usuarios, hospitales y médicos. Devuelve `{ ok, usuarios, hospitales, medicos }`. |
| GET    | `/api/todo/coleccion/:tabla/:busqueda`     | 🔑     | Igual, en una sola colección. `:tabla` ∈ `usuarios`, `medicos`, `hospitales`. Devuelve `{ ok, resultados }`. |

### Imágenes — `/api/upload`

Todas las rutas de este grupo requieren 🔑.

| Método | Ruta                        | Descripción                                                                 |
| ------ | --------------------------- | --------------------------------------------------------------------------- |
| PUT    | `/api/upload/:tipo/:id`     | Sube una imagen (`multipart/form-data`, campo **`imagen`**). `:tipo` ∈ `usuarios`, `medicos`, `hospitales`. Devuelve `{ ok, msg, img }`. |
| GET    | `/api/upload/:tipo/:foto`   | Ruta heredada de la versión con almacenamiento en disco (ver [limitaciones](#otros-errores-y-limitaciones-conocidos)). |

```bash
curl -X PUT http://localhost:3000/api/upload/hospitales/ID_DEL_HOSPITAL \
  -H "x-token: <JWT>" \
  -F "imagen=@foto.jpg"
```

### Resto de rutas

Cualquier otra petición `GET` que no coincida con una ruta anterior devuelve el `index.html` del frontend alojado en `public/` (**con código 200**, incluso si empieza por `/api/`).

## Modelos de datos

**Usuario** (colección `usuarios`)

| Campo     | Tipo     | Notas                                                         |
| --------- | -------- | ------------------------------------------------------------- |
| `nombre`  | String   | Obligatorio                                                   |
| `email`   | String   | Obligatorio y único                                           |
| `password`| String   | Obligatorio. Hash bcrypt (`@@@` para usuarios de Google)      |
| `img`     | String   | URL de la imagen (Cloudinary o la de Google)                  |
| `role`    | String   | Obligatorio; por defecto `USER_ROLE`                          |
| `google`  | Boolean  | `false` por defecto                                           |
| `usuario` | ObjectId | Referencia a `Usuario` (sin uso en la lógica actual)          |
| `uid`     | String   | Campo del esquema sin uso (la respuesta pone el `_id` en `uid`) |

**Hospital** (colección `hospitales`)

| Campo     | Tipo     | Notas                                              |
| --------- | -------- | -------------------------------------------------- |
| `nombre`  | String   | Obligatorio                                        |
| `img`     | String   | URL de la imagen                                   |
| `usuario` | ObjectId | Obligatorio. Referencia a `Usuario` (autor o último editor) |

**Médico** (colección `medicos`)

| Campo      | Tipo     | Notas                                               |
| ---------- | -------- | --------------------------------------------------- |
| `nombre`   | String   | Obligatorio                                         |
| `img`      | String   | URL de la imagen                                    |
| `usuario`  | ObjectId | Obligatorio. Referencia a `Usuario` (autor o último editor) |
| `hospital` | ObjectId | Obligatorio. Referencia a `Hospital`                |

En las respuestas JSON de hospitales y médicos se elimina `__v`; en la de usuarios, además, `password` y `_id` (que se devuelve como `uid`).

## Subida de imágenes (Cloudinary)

- `config/cloudinary.js` configura Cloudinary con las tres variables `CLOUDINARY_*` y un `CloudinaryStorage` para multer:
  - carpeta: **`hospital-mean`**,
  - formatos permitidos: **jpg, jpeg, png, gif**,
  - transformación: **máximo 500×500 px** (`crop: 'limit'`, no recorta ni agranda).
- `PUT /api/upload/:tipo/:id` guarda la URL completa de Cloudinary (`req.file.path`) en el campo `img` del documento.
- Si el documento ya tenía imagen, se intenta **borrar la anterior** de Cloudinary (deduciendo su `public_id` de la URL); si falla, no se interrumpe la subida.
- Si el documento no existe, se borra de Cloudinary la imagen que acaba de subirse y se responde **404**.
- Sin fichero en el campo `imagen`, se responde **400**.
- La carpeta `uploads/` y el helper `helper/actualizar-imagen.js` pertenecen a la versión anterior, que guardaba las imágenes en disco. **Ya no se usan.**

## Frontend incluido en `public/`

`public/` contiene un **build compilado de Angular** (bundles con hash, versiones `es5` y `es2015`). `index.js` lo sirve con `express.static('public')` y, para cualquier otra ruta `GET`, devuelve `public/index.html`, de modo que el router de Angular funcione al recargar.

**Importante:** el build incluido tiene como `base_url` de la API **`https://hospital-mean-backend.onrender.com/api`** (la antigua URL de Render), no esta instancia. Si quieres que el frontend servido desde aquí hable con este mismo backend, tienes que recompilar el frontend con el `base_url` correcto y copiar el resultado a `public/`.

## Despliegue en Vercel

`vercel.json` indica a Vercel que compile `index.js` con `@vercel/node` y que envíe todas las rutas a esa función:

```json
{
  "version": 2,
  "builds": [{ "src": "index.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "index.js" }]
}
```

`index.js` exporta la aplicación (`module.exports = app`) y solo llama a `app.listen()` cuando se ejecuta directamente con `node`, lo que permite usarlo tanto en Vercel como en local.

Pasos:

1. Importa el repositorio en Vercel.
2. Define **todas las variables de entorno** (`DB_CNN`, `JWT_SECRET`, `GOOGLE_ID`, `CLOUDINARY_*`) en *Settings → Environment Variables*. Conviene añadir también `NODE_ENV=production`.
3. Despliega. La API quedará en `https://TU-PROYECTO.vercel.app/api`.
4. En el frontend, pon esa URL en `base_url` de `environment.prod.ts` y vuelve a compilarlo.
5. Si el frontend se publica en un dominio nuevo, añádelo a `allowedOrigins` en `index.js` (ver [CORS](#conexión-con-el-frontend-y-cors)).

Consideraciones:

- En un entorno serverless no se puede contar con el disco para guardar ficheros de forma persistente; por eso las imágenes van a Cloudinary.
- **MongoDB Atlas** debe aceptar las conexiones desde Vercel. Como las funciones serverless no tienen una IP fija por defecto, habitualmente hay que permitir el acceso desde cualquier IP (`0.0.0.0/0`). Si lo haces, usa un usuario de base de datos con los mínimos privilegios y una contraseña fuerte.
- El proyecto estuvo desplegado antes en **Render** (su URL sigue en la lista de CORS y el script de verificación menciona Render). El paquete `heroku` que figura en las dependencias no se usa.

### Script de verificación previa

`verificar-backend-pre-deploy.sh` (se ejecuta con `bash verificar-backend-pre-deploy.sh` desde la raíz) comprueba: que exista `index.js`, el script `start` en `package.json`, el `.gitignore`, el fichero `.env` con `PORT`, `DB_CNN`, `JWT_SECRET`, `GOOGLE_ID` y `GOOGLE_SECRET`, la presencia del endpoint `/health` y que `.env` esté ignorado por Git. Tiene limitaciones: exige `GOOGLE_SECRET` (que el código no usa), no revisa las variables de Cloudinary y sus instrucciones finales hablan de Render.

## Seguridad: problemas conocidos

> Los tres primeros puntos se comprobaron ejecutando los controladores reales con la base de datos simulada. Conviene corregirlos antes de usar esta API con datos reales.

1. **Cualquiera puede registrarse como administrador.** `POST /api/usuarios` es público y crea el usuario con `new Usuario(req.body)`: si el cuerpo incluye `"role": "ADMIN_ROLE"`, el usuario se guarda con ese rol. Solución: construir el usuario con una lista cerrada de campos (`nombre`, `email`, `password`) y no aceptar `role`, `google`, `img` ni `uid` del cliente.
2. **Un usuario normal puede ascender a administrador.** `PUT /api/usuarios/:id` permite editarse a uno mismo y el campo `role` es obligatorio y se aplica tal cual. Solución: ignorar `role` salvo que el que edita sea administrador.
3. **El primer inicio de sesión con Google de un usuario nuevo devuelve 401** aunque el usuario se crea (ver [errores](#otros-errores-y-limitaciones-conocidos)).
4. **Permisos muy abiertos sobre hospitales y médicos.** Cualquier usuario autenticado puede editar o borrar cualquier hospital o médico (no se comprueba rol ni autoría), y `GET /api/hospitales` es público. Además, al crear, `{ usuario: uid, ...req.body }` permite que el cliente sobrescriba el campo `usuario`.
5. **Enumeración de usuarios en el login.** Un email inexistente devuelve 404 y una contraseña incorrecta 400, aunque el mensaje sea el mismo.
6. **Sin límite de intentos** (no hay *rate limiting*) en el login ni en el registro.
7. **Búsquedas con expresiones regulares construidas con texto del usuario** (`new RegExp(busqueda, 'i')`): un patrón no válido, por ejemplo `(`, lanza un error, y un patrón costoso puede ralentizar la base de datos. Solución: escapar los caracteres especiales.
8. **Errores no capturados en controladores `async`.** Express 4 no captura los rechazos de funciones `async` y, por defecto, Node termina el proceso ante un rechazo no capturado. Afectan a las búsquedas, a `GET /api/login/renew`, a `GET /api/hospitales` y a `GET /api/medicos`, que no tienen `try/catch`.
9. **Página de error con detalles técnicos.** Con `NODE_ENV` distinto de `production`, el manejador por defecto de Express muestra la traza del error (se ve, por ejemplo, al rechazar un origen CORS). Define `NODE_ENV=production` en producción.
10. **Secretos:** usa un `JWT_SECRET` largo y aleatorio, y no reutilices el de desarrollo. Los tokens no se pueden revocar antes de su caducidad (12 h).

## Otros errores y limitaciones conocidos

- **`POST /api/login/google` con un usuario nuevo:** el usuario se guarda en la base de datos, pero después se genera el token con `usuarioDB.id`, que es `null` en ese caso, y la respuesta es un **401 «Token no válido»**. Un segundo intento funciona porque el usuario ya existe. Solución: usar `usuario.id`.
- **`GET /api/upload/:tipo/:foto`** busca `uploads/no-img.jpg`, pero el fichero se llama `no-image.jpg` (también existe `no-image.jpeg`), así que **siempre responde 404**. Además, todo el grupo `/api/upload` exige token. Con Cloudinary la ruta ya no es necesaria y se puede eliminar.
- **`GET /api/todo/coleccion/:tabla/:busqueda` con una tabla no válida** envía el error 400 y, a continuación, intenta enviar otra respuesta (`Cannot set headers after they are sent`).
- **`GET /api/login/renew`** falla con un error no controlado si el usuario del token ya no existe.
- **`GET /api/hospitales/:id` y `GET /api/medicos/:id`:** si el id no existe, responden `{ ok: true, hospital: null }` (o `medico: null`) con código 200; ante un error responden `{ ok: false }` también con código 200.
- **Rutas `/api/...` inexistentes** devuelven el `index.html` con código 200 (por el *catch-all* del SPA), lo que oculta los 404 de la API.
- **El build de `public/` apunta a la URL antigua de Render** (ver [Frontend incluido en `public/`](#frontend-incluido-en-public)).
- **Dependencias sobrantes:** `express-fileupload`, `uuid` y `heroku` no se usan en el código (esta última es muy pesada), y falta `nodemon`, que sí usa el script `start:dev`.
- **Código heredado:** `helper/actualizar-imagen.js` y la carpeta `uploads/` no se usan. El `.gitignore` excluye `*.jpg`, `*.png` y `*.gif` de `uploads/`, pero no `*.jpeg`, por lo que esas imágenes están en el repositorio.
- **Detalles menores:** quedan `console.log` de depuración (por ejemplo, `console.log(res.json)` en los `getById`), los comentarios de cabecera de `routes/uploads.js` dicen `/api/uploads/` pero la ruta real es `/api/upload`, y `getUsuarios` tiene un tamaño de página fijo de 5.
- **No hay tests automáticos ni *linter*.**

## Mejoras sugeridas

- Corregir los puntos de [Seguridad](#seguridad-problemas-conocidos), empezando por los tres primeros.
- Añadir un *wrapper* para controladores `async` (o `express-async-errors`) y un manejador de errores y de rutas no encontradas (404 en JSON para `/api/*`).
- Mover la lista de orígenes CORS a una variable de entorno y devolver 403 en lugar de 500.
- Añadir `helmet`, límite de peticiones (`express-rate-limit`) y validación de `ObjectId` en los parámetros `:id`.
- Comprobar el rol (o la autoría) antes de editar o borrar hospitales y médicos.
- Escapar las búsquedas o usar un índice de texto de MongoDB.
- Eliminar el código heredado (`uploads/`, `actualizar-imagen.js`, ruta `GET /api/upload/...`) y las dependencias sin uso; añadir `nodemon` como `devDependency`.
- Añadir un script para crear el usuario administrador inicial y un `.env.example`.
- Añadir pruebas (por ejemplo, con Jest y Supertest) y ESLint.
- Actualizar dependencias antiguas (`jsonwebtoken`, `google-auth-library`, `cloudinary`, etc.) tras revisar sus cambios incompatibles.

## Solución de problemas

| Síntoma | Causa probable | Qué hacer |
| ------- | -------------- | --------- |
| `nodemon: not found` al ejecutar `npm run start:dev` | `nodemon` no está en las dependencias | `npm i -D nodemon` o `npx nodemon index.js`. |
| `MongooseError: The uri parameter to openUri() must be a string, got "undefined"` | Falta `DB_CNN` (o no se cargó el `.env`) | Define `DB_CNN` en el `.env`. El servidor arranca igualmente, pero sin base de datos. |
| Error de conexión con MongoDB Atlas | IP no permitida o credenciales incorrectas | Revisa *Network Access* en Atlas y la cadena de conexión. |
| `{"ok":false,"msg":"No hay token en la petición"}` (401) | Falta la cabecera `x-token` | Envía el JWT en `x-token`, no en `Authorization`. |
| `{"ok":false,"msg":"Token no válido"}` (401) | Token caducado, manipulado o firmado con otro `JWT_SECRET` | Vuelve a iniciar sesión o usa `/api/login/renew` antes de que caduque. |
| HTTP 500 con `No permitido por CORS: <origen>` | El origen del frontend no está en `allowedOrigins` | Añádelo en `index.js` y vuelve a desplegar. |
| Login con Google falla con 401 | `GOOGLE_ID` distinto del ID de cliente del frontend, token caducado o primer acceso del usuario (ver [errores](#otros-errores-y-limitaciones-conocidos)) | Usa el mismo ID de cliente en ambos lados y reintenta. |
| `No se subió ningún archivo` (400) | El campo del formulario no se llama `imagen` | Envía el fichero en un campo `imagen`. |
| Falla la subida de imágenes | Faltan o son incorrectas las variables `CLOUDINARY_*`, o el formato no es jpg/jpeg/png/gif | Revisa las variables y el formato. |
| El frontend servido desde el backend llama a Render | El build de `public/` usa la URL antigua | Recompila el frontend con el `base_url` correcto y reemplaza `public/`. |
| Una ruta `/api/...` devuelve HTML con 200 | La ruta no existe y entra el *catch-all* del SPA | Revisa la URL y el método. |

## Autor y licencia

Proyecto de [**jsersan**](https://github.com/jsersan).

`package.json` declara la licencia **ISC**, pero el repositorio no incluye un fichero `LICENSE`. Las dependencias y el build del frontend de `public/` conservan sus propias licencias (ver `public/3rdpartylicenses.txt`).
