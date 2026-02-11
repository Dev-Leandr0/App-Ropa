import { config } from "../config/env.js";

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Error interno del servidor";
  let type = "ServerError";
  let code = "UNEXPECTED_ERROR";

  // Errores de dominio de la aplicación (auth, session, business rules, etc.)
  if (err.isAppError === true) {
    statusCode = err.status || 500;
    message = err.message;
    type = err.name || "AppError";
    code = err.code || "APP_ERROR";
  }

  // Errores de Sequelize
  else if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    type = "SequelizeValidationError";
    message = "Datos inválidos";
    code = "DB_VALIDATION_ERROR";
  } else if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    type = "SequelizeUniqueConstraintError";
    message = "Conflicto de datos";
    code = "DB_UNIQUE_CONSTRAINT";
  }

  // JWT errors
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Token inválido";
    type = "JWTError";
    code = "AUTH_TOKEN_INVALID";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expirado";
    type = "JWTExpired";
    code = "AUTH_TOKEN_EXPIRED";
  }

  // Logging (según entorno)
  if (config.NODE_ENV !== "production") {
    console.error(err);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      type,
      status: statusCode,
      code,
    },
  });
};

export default errorHandler;
