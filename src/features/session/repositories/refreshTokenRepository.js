import { Op } from "sequelize";
import RefreshToken from "../models/RefreshToken.js";

export const pruneRefreshTokens = async (userId, maxTokens, transaction) => {
  const tokens = await RefreshToken.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
    attributes: ["id"],
    transaction,
  });

  if (tokens.length <= maxTokens) return;

  const idsToDelete = tokens.slice(maxTokens).map((t) => t.id);

  await RefreshToken.destroy({
    where: { id: idsToDelete },
    transaction,
  });
};

export const getActiveSessionsByUser = (userId) => {
  return RefreshToken.findAll({
    where: {
      userId,
      revoked: false,
      expiresAt: { [Op.gt]: new Date() },
    },
    attributes: ["id", "ipAddress", "userAgent", "lastUsedAt", "createdAt"],
    order: [["lastUsedAt", "DESC"]],
  });
};

export const revokeSessionById = async (sessionId, userId) => {
  const [updatedRows] = await RefreshToken.update(
    {
      revoked: true,
      lastUsedAt: new Date(),
    },
    {
      where: {
        id: sessionId,
        userId,
        revoked: false,
      },
    },
  );

  return updatedRows > 0;
};

export const revokeAllSessionsByUser = async (userId) => {
  await RefreshToken.update(
    {
      revoked: true,
      lastUsedAt: new Date(),
    },
    {
      where: {
        userId,
        revoked: false,
      },
    },
  );

  return true;
};
