[![Netlify Status](https://api.netlify.com/api/v1/badges/c0404707-19bc-4024-ace9-08b03a4aa12c/deploy-status)](https://app.netlify.com/projects/lucent-beignet-0a3357/deploys)

# HelpDesk API

Sistema de gestión de tickets para soporte técnico (Call Center), desarrollado con Node.js, Express y MySQL.

## 🚀 Tecnologías
- **Backend**: Node.js + Express
- **Base de Datos**: MySQL (Railway)
- **Autenticación**: JWT (JSON Web Tokens)
- **Documentación**: Swagger UI

## ⚙️ Configuración e Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia el archivo de ejemplo y completa los valores reales. `JWT_SECRET` es obligatorio: el servidor no arranca si falta.
   ```bash
   cp .env.example .env
   ```

   Variables principales:
   ```env
   PORT=4000
   JWT_SECRET=
   JWT_EXPIRES_IN=24h
   DB_HOST=
   DB_PORT=3306
   DB_USER=
   DB_PASSWORD=
   DB_NAME=
   DB_SSL=false
   DB_WAIT_FOR_CONNECTIONS=true
   DB_CONNECTION_LIMIT=10
   DB_MAXIDLE=10
   DB_IDLE_TIMEOUT=60000
   DB_QUEUE_LIMIT=0
   ADMIN_EMAIL=
   ADMIN_PASSWORD=
   ```

   En un despliegue existente (por ejemplo Render), define `JWT_SECRET` en las variables de entorno del servicio. Ya no existe un valor de respaldo en el código.

3. **Inicializar la base de datos** con `railway-schema.sql` y crear el administrador:
   ```bash
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='elige-una-password' node create-admin.js
   ```
   También puedes pasar las credenciales por CLI:
   ```bash
   node create-admin.js --email admin@example.com --password 'elige-una-password'
   ```
   El script no imprime la contraseña en consola.

4. **Iniciar servidor:**
   ```bash
   npm run dev
   ```
   El servidor correrá en `http://localhost:4000`.

## 📚 Documentación API (Swagger)
Una vez iniciado el servidor, visita:
👉 **[http://localhost:4000/api-docs](http://localhost:4000/api-docs)**

Aquí podrás probar todos los endpoints interactivamente.

![Documentación Swagger de HelpDesk API](docs/swagger.png)

## 👥 Roles y Permisos

El sistema maneja 4 roles con permisos granulares:

| Acción | Admin | Supervisor | Agente | Usuario (Cliente) |
|--------|-------|------------|--------|-------------------|
| **Tickets** |
| Ver Todos | ✅ | ✅ | ❌ (Solo asignados) | ❌ (Solo propios) |
| Crear | ✅ | ✅ | ✅ | ✅ |
| Editar (Estado/Agente) | ✅ | ✅ | ✅ | ❌ |
| Editar (Desc/Prioridad) | ✅ | ✅ | ✅ | ✅ (Solo propios) |
| Asignar Agente | ✅ | ✅ | ✅ | ❌ |
| Cancelar | ✅ | ✅ | ❌ | ✅ (Solo propios) |
| **Usuarios** |
| Ver Lista | ✅ | ✅ | ✅ | ❌ |
| Ver Perfil Detallado | ✅ | ✅ | ❌ (Solo propio) | ❌ (Solo propio) |
| Crear/Editar/Borrar | ✅ | ❌ | ❌ | ❌ |
| **Clientes** |
| Ver Lista | ✅ | ✅ | ✅ | ❌ |
| Crear/Editar | ✅ | ✅ | ✅ | ❌ |
| Eliminar | ✅ | ❌ | ❌ | ❌ |
| **Dashboard** |
| Ver Stats Globales | ✅ | ✅ | ❌ | ❌ |
| Ver Stats Propios | N/A | N/A | ✅ | ✅ |

## 📊 Dashboard
Endpoint: `GET /dashboard/resumen`
Devuelve estadísticas personalizadas según el rol:
- **Admin/Supervisor**: Total de tickets de la empresa.
- **Agente**: Total de tickets asignados.
- **Usuario**: Total de tickets creados.

## 📂 Estructura del Proyecto
- `src/Controllers`: Lógica de negocio.
- `src/routes`: Definición de endpoints y protección por roles.
- `config/db.js`: Conexión a base de datos.
- `config/jwt.js`: Middleware de autenticación.
- `docs/swagger.png`: Captura de la documentación Swagger.

## 📄 Licencia

Este proyecto está publicado bajo la licencia [MIT](LICENSE).
