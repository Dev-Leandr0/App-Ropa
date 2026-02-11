import { AppError } from "../../../shared/errors/appError.js";

export const sessionError = ({
  message,
  status = 404,
  code = "SESSION_ERROR",
} = {}) =>
  new AppError({
    message,
    status,
    code,
    type: "SessionError",
  });

export const SESSION_ERRORS = {
  NOT_FOUND: () =>
    sessionError({
      message: "Sesión no encontrada",
      status: 404,
      code: "SESSION_NOT_FOUND",
    }),
};
