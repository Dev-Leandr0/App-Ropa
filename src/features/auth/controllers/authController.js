import User from "../models/User.js"
import { Op } from "sequelize";
import { login, refreshAccessToken, logout } from "../services/authService.js";
import { config } from "../../../shared/config/env.js";
import { VALIDATION_ERRORS } from "../../../shared/errors/validationErrors.js";
import { AUTH_ERRORS } from "../errors/authErrors.js";
import { logEvent } from "../../audit/services/auditService.js";
import { AUDIT_ACTIONS } from "../../audit/constants/auditActions.js";
import { AUDIT_RESOURCES } from "../../audit/constants/auditResources.js";
import { ok } from "../../../shared/utils/responseUtils.js";

const getRequestContext = (req) => ({
  requestId: req.id,
  ip:
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket.remoteAddress,
  userAgent: req.headers["user-agent"],
});

export const registerController = async (req, res, next) => {
  try {
    const { dni, firstName, lastName, email, password, phone } = req.body;

    // Validación
    if (!dni || !firstName || !lastName || !email || !password) {
      throw VALIDATION_ERRORS.MISSING_FIELDS();
    }

    // Verificar duplicados (email o dni)
    const userExist = await User.findOne({
      where: {
        [Op.or]: [{ email }, { dni }],
      },
    });

    if (userExist) {
      throw VALIDATION_ERRORS.BAD_FORMAT("Usuario ya registrado");
    }

    // Crear usuario (password se hashea en el modelo)
    const user = await User.create({
      dni,
      firstName,
      lastName,
      email,
      password,
      phone,
    });

    // Salida sin pass
    const { password: _, ...userSafe } = user.get({ plain: true });

    return ok(res, {
      status: 201,
      message: "Usuario registrado exitosamente",
      data: { user: userSafe },
    });
  } catch (error) {
    next(error);
  }
};

export const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validación
    if (!email || !password) {
      throw VALIDATION_ERRORS.MISSING_FIELDS("Email y password son obligatorios");
    }

    // Capturar IP y dispositivo ANTES del login
    const { ip, userAgent, requestId } = getRequestContext(req);

    const result = await login({ email, password, ip, userAgent });

    // Colocar refresh token en cookie HTTP-only
    const isProd = config.NODE_ENV === "production";

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    try {
      await logEvent({
        action: AUDIT_ACTIONS.LOGIN_SUCCESS,
        userId: result.user.id,
        resource: AUDIT_RESOURCES.AUTH,
        resourceId: null,
        requestId,
        ip,
        userAgent,
      });
    } catch (error) {
      req.log?.error({ err: error }, "audit log failed");
    }

    return ok(res, {
      message: "Inicio de sesión exitoso",
      data: { user: result.user, accessToken: result.accessToken },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshTokenController = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      throw AUTH_ERRORS.REFRESH_REQUIRED();
    }

    const result = await refreshAccessToken(token);

    if (!result) {
      res.clearCookie("refreshToken");
      throw AUTH_ERRORS.REFRESH_INVALID_OR_EXPIRED();
    }

    const isProd = config.NODE_ENV === "production";

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    const { ip, userAgent, requestId } = getRequestContext(req);
    try {
      await logEvent({
        action: AUDIT_ACTIONS.REFRESH_SUCCESS,
        userId: result.userId,
        resource: AUDIT_RESOURCES.AUTH,
        resourceId: null,
        requestId,
        ip,
        userAgent,
      });
    } catch (error) {
      req.log?.error({ err: error }, "audit log failed");
    }

    return ok(res, {
      message: "Token renovado",
      data: { accessToken: result.accessToken },
    });
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    const isProd = config.NODE_ENV === "production";

    let userId = null;
    if (token) {
      userId = await logout(token);
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "None" : "Lax",
      path: "/",
    });

    const { ip, userAgent, requestId } = getRequestContext(req);
    try {
      await logEvent({
        action: AUDIT_ACTIONS.LOGOUT,
        userId,
        resource: AUDIT_RESOURCES.AUTH,
        resourceId: null,
        requestId,
        ip,
        userAgent,
      });
    } catch (error) {
      req.log?.error({ err: error }, "audit log failed");
    }

    return ok(res, {
      message: "Logout exitoso",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
