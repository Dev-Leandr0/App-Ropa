# Documentación General

Este documento describe el estado actual de la aplicación (backend) según el código en `src/`.

## Resumen

Aplicación Node.js (Express) que expone una API REST con autenticación JWT, refresh tokens con rotación y manejo de sesiones. Usa PostgreSQL vía Sequelize.

## Stack

- Runtime: Node.js con ES Modules.
- Framework: Express.
- Base de datos: PostgreSQL.
- ORM: Sequelize.
- Auth: JWT (`accessToken` + `refreshToken`).
- Logging HTTP: Morgan.

## Arranque

- Entrada: `src/index.js`.
- Conexión DB: `src/database/Connection.js`.
- Sincronización de tablas: `sequelize.sync({ alter: true })` al iniciar.
- Puerto: `PORT` o `3000` por defecto.

## Configuración por Entorno

Variables utilizadas actualmente:
- `POSTGRESQL_DB`
- `POSTGRESQL_USER`
- `POSTGRESQL_PASS`
- `ACCESS_TOKEN_SECRET`
- `REFRESH_TOKEN_SECRET`
- `PORT`
- `NODE_ENV`
- `MORGAN_LOG`

Valores de auth en `src/config/authConfig.js`:
- `ACCESS_TOKEN_EXPIRES = 15m`
- `REFRESH_TOKEN_EXPIRES = 7d`
- `REFRESH_TOKEN_DAYS = 7`
- `MAX_REFRESH_TOKENS = 5`
- `JWT_ISSUER = app-ropa-api`
- `JWT_AUDIENCE = app-ropa-client`

## Rutas

Base de rutas: `/api`.

Autenticación:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh-token`
- `POST /api/auth/logout`

Sesiones (requieren `Authorization: Bearer <accessToken>`):
- `GET /api/sessions`
- `DELETE /api/sessions/:id`
- `DELETE /api/sessions`

## Modelos

`User` (`src/models/User.js`):
- Campos: `dni`, `firstName`, `lastName`, `email`, `password`, `phone`, `role`, `isActive`.
- `role` enum: `ADMIN`, `CUSTOMER`, `SELLER`.
- Hook `beforeSave` para hash de password.

`RefreshToken` (`src/models/RefreshToken.js`):
- Campos: `tokenHash`, `expiresAt`, `ipAddress`, `userAgent`, `lastUsedAt`, `revoked`.
- Relación: `User hasMany RefreshToken` con cascada en borrado.

## Middleware

- `authenticateToken` valida `accessToken`, usuario activo y exige al menos una sesión activa.
- `authorizeRoles` aplica control por roles.
- `errorHandler` centraliza errores (JWT, Sequelize, genéricos).

## Contrato de Autenticación y Autorización

Orden obligatorio de middlewares:

1. `authenticateToken`
2. `authorizeRoles`

Semántica:
- `authenticateToken` garantiza que `req.user` exista y valida autenticación.
- `authorizeRoles` asume autenticación previa y solo valida permisos.

## Flujo de Autenticación (alto nivel)

1. `POST /api/auth/login` valida credenciales y emite `accessToken` + cookie `refreshToken`.
2. `POST /api/auth/refresh-token` rota el refresh token y devuelve un nuevo `accessToken`.
3. `POST /api/auth/logout` revoca el refresh token actual si existe cookie.
4. `/api/sessions` lista y revoca sesiones activas.

## Scripts

- `pnpm dev` inicia el servidor con `nodemon`.
- `pnpm test` no tiene tests configurados.

## Respuestas Estandarizadas

Todas las respuestas exitosas siguen la forma:

```json
{
  "success": true,
  "message": "Mensaje descriptivo",
  "data": {}
}
```

Todas las respuestas de error siguen la forma:

```json
{
  "success": false,
  "error": {
    "message": "Mensaje descriptivo",
    "type": "TipoDeError",
    "status": 400,
    "code": "CODIGO_DE_ERROR"
  }
}
```
