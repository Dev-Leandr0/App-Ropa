import {
  getActiveSessionsByUser,
  revokeSessionById,
  revokeAllSessionsByUser,
} from "../repositories/refreshTokenRepository.js";

import { SESSION_ERRORS } from "../errors/sessionErrors.js";

// Obtener sesiones activas del usuario
export const getSessions = async (userId) => {
  return getActiveSessionsByUser(userId);
};

// Revocar una sesión puntual
export const revokeSession = async ({ sessionId, userId }) => {
  const revoked = await revokeSessionById(sessionId, userId);

  if (!revoked) {
    throw SESSION_ERRORS.NOT_FOUND();
  }

  return true;
};

// Revocar todas las sesiones del usuario
export const revokeAllSessions = async (userId) => {
  await revokeAllSessionsByUser(userId);
  return true;
};
