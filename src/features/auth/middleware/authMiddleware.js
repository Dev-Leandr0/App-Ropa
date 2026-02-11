import User from "../models/User.js"
import RefreshToken from "../../session/models/RefreshToken.js";
import { verifyAccessToken } from "../../../shared/utils/tokenUtils.js";
import { AUTH_ERRORS } from "../errors/authErrors.js";

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw AUTH_ERRORS.NO_TOKEN();
    }

    const [scheme, token] = authHeader.trim().split(/\s+/);
    if (scheme.toLowerCase() !== "bearer" || !token) {
      throw AUTH_ERRORS.BAD_FORMAT();
    }

    const { valid, payload } = verifyAccessToken(token);
    if (!valid) {
      throw AUTH_ERRORS.INVALID_OR_EXPIRED();
    }

    const user = await User.findByPk(payload.sub);
    if (!user) {
      throw AUTH_ERRORS.USER_NOT_FOUND();
    }

    if (!user.isActive) {
      throw AUTH_ERRORS.ACCOUNT_DISABLED();
    }

    // Alta seguridad: bloquear si no hay sesiones activas (refresh tokens)
    const activeSessions = await RefreshToken.count({
      where: { userId: user.id, revoked: false },
    });

    if (activeSessions === 0) {
      throw AUTH_ERRORS.SESSION_EXPIRED();
    }

    req.user = {
      sub: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeRoles =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      throw AUTH_ERRORS.NOT_AUTHENTICATED();
    }

    if (!roles.includes(req.user.role)) {
      throw AUTH_ERRORS.FORBIDDEN();
    }

    next();
  };
