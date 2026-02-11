import { VALIDATION_ERRORS } from "../errors/validationErrors.js";

const summarizeError = (details) => {
  if (!Array.isArray(details) || details.length === 0) {
    return "Formato inválido";
  }

  const missing = details.some((d) => d.type === "any.required");
  if (missing) return "Faltan campos obligatorios";

  return "Formato inválido";
};

export const validate =
  ({ body, params, query }) =>
  (req, res, next) => {
    try {
      if (body) {
        const { error, value } = body.validate(req.body, {
          abortEarly: false,
        });
        if (error) {
          const message = summarizeError(error.details);
          if (message === "Faltan campos obligatorios") {
            throw VALIDATION_ERRORS.MISSING_FIELDS(message);
          }
          throw VALIDATION_ERRORS.BAD_FORMAT(message);
        }
        req.body = value;
      }

      if (params) {
        const { error, value } = params.validate(req.params, {
          abortEarly: false,
        });
        if (error) {
          const message = summarizeError(error.details);
          if (message === "Faltan campos obligatorios") {
            throw VALIDATION_ERRORS.MISSING_FIELDS(message);
          }
          throw VALIDATION_ERRORS.BAD_FORMAT(message);
        }
        req.params = value;
      }

      if (query) {
        const { error, value } = query.validate(req.query, {
          abortEarly: false,
        });
        if (error) {
          const message = summarizeError(error.details);
          if (message === "Faltan campos obligatorios") {
            throw VALIDATION_ERRORS.MISSING_FIELDS(message);
          }
          throw VALIDATION_ERRORS.BAD_FORMAT(message);
        }
        req.query = value;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
