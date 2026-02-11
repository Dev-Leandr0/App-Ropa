import {
  getSessions,
  revokeSession,
  revokeAllSessions,
} from "../services/sessionService.js"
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


/**
 * GET /sessions
 * Lista todas las sesiones activas del usuario
 */
export const getSessionsController = async (req, res, next) => {
  try {
    const userId = req.user.sub;

    const sessions = await getSessions(userId);

    return ok(res, {
      message: "Sesiones activas",
      data: { sessions },
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE /sessions/:id
 * Revoca una sesión específica (logout remoto)
 */
export const revokeSessionController = async (req, res, next) => {
  try {
    const userId = req.user.sub;
    const sessionId = req.params.id;

    await revokeSession({ sessionId, userId });

    const { ip, userAgent, requestId } = getRequestContext(req);
    try {
      await logEvent({
        action: AUDIT_ACTIONS.SESSION_REVOKED,
        userId,
        resource: AUDIT_RESOURCES.SESSION,
        resourceId: sessionId,
        requestId,
        ip,
        userAgent,
      });
    } catch (error) {
      req.log?.error({ err: error }, "audit log failed");
    }

    return ok(res, {
      message: "Sesión cerrada correctamente",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE /sessions
 * Logout global: revoca todas las sesiones
 */
export const revokeAllSessionsController = async (req, res, next) => {
  try {
    const userId = req.user.sub;

    await revokeAllSessions(userId);

    const { ip, userAgent, requestId } = getRequestContext(req);
    try {
      await logEvent({
        action: AUDIT_ACTIONS.SESSIONS_REVOKED_ALL,
        userId,
        resource: AUDIT_RESOURCES.SESSION,
        resourceId: null,
        requestId,
        ip,
        userAgent,
      });
    } catch (error) {
      req.log?.error({ err: error }, "audit log failed");
    }

    return ok(res, {
      message: "Todas las sesiones fueron cerradas correctamente",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
