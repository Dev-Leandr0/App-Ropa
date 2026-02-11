# Autenticación y Sesiones

Este documento describe el flujo de autenticación, la rotación de refresh tokens, el manejo de sesiones y los endpoints relacionados.

## Resumen de Flujo

1. `POST /api/auth/login` valida credenciales.
2. Se emite `accessToken` (JWT corto) en el body.
3. Se emite `refreshToken` (JWT largo) en cookie `HttpOnly`.
4. El `refreshToken` se guarda en DB como hash HMAC SHA-256.
5. En `POST /api/auth/refresh-token`, el refresh token rota y se devuelve un nuevo `accessToken` y cookie nueva.
6. `POST /api/auth/logout` revoca el refresh token actual (si existe cookie).
7. `/api/sessions` permite listar y revocar sesiones activas con `accessToken` (Bearer).

## Configuración y Constantes

1. `ACCESS_TOKEN_SECRET` y `REFRESH_TOKEN_SECRET` deben estar en el entorno.
2. Config global en `src/config/authConfig.js` (`AUTH_CONFIG`).
3. `ACCESS_TOKEN_EXPIRES = 15m` y `REFRESH_TOKEN_EXPIRES = 7d` en `AUTH_CONFIG`.
4. Límite máximo de sesiones por usuario: `MAX_REFRESH_TOKENS = 5` en `AUTH_CONFIG`.
5. Caducidad de refresh token en DB: `REFRESH_TOKEN_DAYS = 7` en `AUTH_CONFIG`.
6. `JWT_ISSUER` y `JWT_AUDIENCE` del JWT en `AUTH_CONFIG`.

## Modelo de Datos

Archivo: `src/models/RefreshToken.js`.

Campos principales:
1. `tokenHash` (SHA-256 hex) con `unique: true`.
2. `expiresAt` fecha de expiración del refresh token.
3. `ipAddress`, `userAgent`, `lastUsedAt` para auditoría.
4. `revoked` para revocación lógica.
5. Relación `User hasMany RefreshToken` con cascada en borrado.

## Hash de Refresh Token

Archivo: `src/utils/hashUtils.js`.

1. El refresh token se guarda como HMAC SHA-256 usando `REFRESH_TOKEN_SECRET`.
2. Si falta `REFRESH_TOKEN_SECRET`, el proceso lanza error al iniciar.

## Utilidades (Utils)

Archivos:
1. `src/utils/hashUtils.js` hash HMAC SHA-256 de refresh token.
2. `src/utils/dateUtils.js` cálculo de expiración.
3. `src/utils/authErrorUtils.js` errores de dominio.
4. `src/utils/tokenUtils.js` generación y verificación de JWT.

## Repositorios

Archivo: `src/repositories/refreshTokenRepository.js`.

1. `pruneRefreshTokens(userId, maxTokens, transaction)` elimina tokens antiguos y mantiene el máximo.
2. `getActiveSessionsByUser(userId)` lista sesiones vigentes.
3. `revokeSessionById(sessionId, userId)` revoca una sesión puntual.
4. `revokeAllSessionsByUser(userId)` revoca todas las sesiones.

## Servicios

### authService

Archivo: `src/service/auth/authService.js`.

`login({ email, password, ip, userAgent })`:
1. Valida usuario y contraseña.
2. Genera `accessToken` y `refreshToken`.
3. Guarda el hash del refresh token con metadata.
4. Ejecuta `pruneRefreshTokens` para mantener máximo 5 tokens.

`refreshAccessToken(refreshToken)`:
1. Valida JWT de refresh token.
2. Busca hash en DB con lock de transacción.
3. Si no existe, revoca todas las sesiones del usuario.
4. Si está revocado o expirado, rechaza.
5. Rota el refresh token, revoca el anterior y guarda el nuevo.
6. Ejecuta `pruneRefreshTokens`.

`logout(refreshToken)`:
1. Marca como `revoked` el refresh token actual.

### sessionService

Archivo: `src/service/session/sessionService.js`.

1. `getSessions(userId)` lista sesiones activas.
2. `revokeSession({ sessionId, userId })` revoca una sesión puntual.
3. `revokeAllSessions(userId)` revoca todas las sesiones activas.

## Controladores y Handlers

1. `src/controllers/authController.js` maneja registro, login, refresh y logout.
2. `src/controllers/sessionController.js` maneja listado y revocación de sesiones.
3. `src/handlers/authHandler.js` delega a controladores y expone handlers para rutas.

## Middleware de Autenticación

Archivo: `src/middleware/authMiddleware.js`.

1. Valida `Authorization: Bearer <accessToken>`.
2. Verifica usuario activo en DB.
3. Verifica que exista al menos una sesión activa.
4. Inyecta `req.user = { sub, role }` para uso posterior.

## Endpoints

Base: `/api` (ver `src/app.js` y `src/routes/MainRoutes.js`).

Autenticación:
1. `POST /api/auth/register`
2. `POST /api/auth/login`
3. `POST /api/auth/refresh-token`
4. `POST /api/auth/logout`

Sesiones:
1. `GET /api/sessions`
2. `DELETE /api/sessions/:id`
3. `DELETE /api/sessions`

Notas:
1. Todas las rutas de `/api/sessions` requieren `Authorization: Bearer <accessToken>`.
2. El `:id` de sesión corresponde al `id` del registro `RefreshToken` (no al token en sí).

## Cookies

En login y refresh:
1. `refreshToken` se envía como cookie `httpOnly`.
2. `secure` y `sameSite` dependen de `NODE_ENV`.
3. `maxAge` = 7 días.
4. En `POST /api/auth/refresh-token` y `POST /api/auth/logout`, el refresh token se lee desde la cookie `refreshToken`.

## Respuestas y Errores

El handler global está en `src/middleware/errorHandler.js`.

Ejemplos de errores típicos:
1. 400: campos obligatorios ausentes o formato inválido.
2. 401: credenciales inválidas o access token faltante.
3. 403: refresh token revocado o sesión comprometida.
4. 404: sesión no encontrada al revocar.

## Notas de Seguridad

1. Rotación de refresh tokens previene reutilización y limita daño si se filtran.
2. En caso de reuse, se revocan todas las sesiones del usuario.
3. El access token requiere al menos una sesión activa válida.
