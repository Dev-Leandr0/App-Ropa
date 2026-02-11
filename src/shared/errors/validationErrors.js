import { AppError } from "../errors/appError.js";

export const validationError = ({
  message,
  status = 400,
  code = "VALIDATION_ERROR",
} = {}) =>
  new AppError({
    message,
    status,
    code,
    type: "ValidationError",
  });

export const VALIDATION_ERRORS = {
  MISSING_FIELDS: (message = "Faltan campos obligatorios") =>
    validationError({
      message,
      code: "VALIDATION_MISSING_FIELDS",
    }),
  BAD_FORMAT: (message = "Formato inválido") =>
    validationError({
      message,
      code: "VALIDATION_BAD_FORMAT",
    }),
};
