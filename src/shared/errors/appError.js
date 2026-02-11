export class AppError extends Error {
  constructor({ message, status, code, type }) {
    super(message);

    this.name = type || "AppError";
    this.status = status;
    this.code = code;
    this.isAppError = true;

    Error.captureStackTrace?.(this, this.constructor);
  }
}
