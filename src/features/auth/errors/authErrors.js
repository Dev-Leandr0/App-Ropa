import { AppError } from "../../../shared/errors/appError.js";

export const authError = ({
  message,
  status = 401,
  code = "AUTH_ERROR",
} = {}) =>
  new AppError({
    message,
    status,
    code,
    type: "AuthError",
  });

export const AUTH_ERRORS = {
  NO_TOKEN: () =>
    authError({
      message: "Access token requerido",
      status: 401,
      code: "AUTH_NO_TOKEN",
    }),
  NOT_AUTHENTICATED: () =>
    authError({
      message: "No autenticado",
      status: 401,
      code: "AUTH_NOT_AUTHENTICATED",
    }),
  BAD_FORMAT: () =>
    authError({
      message: "Formato inválido. Use: Bearer <token>",
      status: 400,
      code: "AUTH_BAD_FORMAT",
    }),
  INVALID_OR_EXPIRED: () =>
    authError({
      message: "Token inválido o expirado",
      status: 401,
      code: "AUTH_INVALID_OR_EXPIRED",
    }),
  USER_NOT_FOUND: () =>
    authError({
      message: "Usuario no existe",
      status: 401,
      code: "AUTH_USER_NOT_FOUND",
    }),
  ACCOUNT_DISABLED: () =>
    authError({
      message: "Cuenta deshabilitada",
      status: 403,
      code: "AUTH_ACCOUNT_DISABLED",
    }),
  SESSION_EXPIRED: () =>
    authError({
      message: "Sesión inválida. Debe autenticarse nuevamente",
      status: 401,
      code: "AUTH_SESSION_EXPIRED",
    }),
  INVALID_CREDENTIALS: () =>
    authError({
      message: "Credenciales inválidas",
      code: "AUTH_INVALID_CREDENTIALS",
    }),
  REFRESH_REQUIRED: () =>
    authError({
      message: "Refresh token requerido",
      status: 401,
      code: "AUTH_REFRESH_REQUIRED",
    }),
  REFRESH_REVOKED: () =>
    authError({
      message: "Token revocado",
      status: 403,
      code: "AUTH_REFRESH_REVOKED",
    }),
  REFRESH_INVALID_OR_EXPIRED: () =>
    authError({
      message: "Refresh token inválido o expirado",
      status: 403,
      code: "AUTH_REFRESH_INVALID_OR_EXPIRED",
    }),
  SESSION_COMPROMISED: () =>
    authError({
      message: "Sesión comprometida, vuelva a iniciar sesión",
      status: 403,
      code: "AUTH_SESSION_COMPROMISED",
    }),
  FORBIDDEN: () =>
    authError({
      message: "No autorizado",
      status: 403,
      code: "AUTH_FORBIDDEN",
    }),
};
