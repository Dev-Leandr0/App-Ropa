// Core
import bcrypt from "bcrypt";

// DB
import { sequelize } from "../../../shared/database/connection.js";
import User from "../models/User.js";
import RefreshToken from "../../session/models/RefreshToken.js";

// Config
import { AUTH_CONFIG } from "../../../shared/config/authConfig.js";

// Utils (puros)
import { hashRefreshToken } from "../../../shared/utils/hashUtils.js";
import { AUTH_ERRORS } from "../errors/authErrors.js"
import { calculateExpiryDate } from "../../../shared/utils/dateUtils.js";

// Tokens
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../../shared/utils/tokenUtils.js";

// Repositories
import { pruneRefreshTokens } from "../../session/repositories/refreshTokenRepository.js";

export const login = async ({ email, password, ip, userAgent }) => {
  const user = await User.findOne({ where: { email } });

  if (!user || !user.isActive) {
    throw AUTH_ERRORS.INVALID_CREDENTIALS();
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw AUTH_ERRORS.INVALID_CREDENTIALS();
  }

  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken(user.id);
  const refreshTokenHash = hashRefreshToken(refreshToken);

  await sequelize.transaction(async (t) => {
    await pruneRefreshTokens(user.id, AUTH_CONFIG.MAX_REFRESH_TOKENS, t);

    await RefreshToken.create(
      {
        tokenHash: refreshTokenHash,
        userId: user.id,
        expiresAt: calculateExpiryDate(AUTH_CONFIG.REFRESH_TOKEN_DAYS),
        ipAddress: ip?.replace("::ffff:", ""),
        userAgent,
        lastUsedAt: new Date(),
      },
      { transaction: t },
    );
  });

  const { password: _, ...userSafe } = user.get({ plain: true });

  return {
    accessToken,
    refreshToken,
    user: userSafe,
  };
};

export const refreshAccessToken = async (refreshToken) => {
  const { valid, payload } = verifyRefreshToken(refreshToken);
  if (!valid) return null;

  const tokenHash = hashRefreshToken(refreshToken);

  return sequelize.transaction(async (t) => {
    const storedToken = await RefreshToken.findOne({
      where: { tokenHash },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    // Reuse detectado → compromiso total
    if (!storedToken) {
      await RefreshToken.update(
        { revoked: true },
        { where: { userId: payload.sub }, transaction: t },
      );

      throw AUTH_ERRORS.SESSION_COMPROMISED();
    }

    if (storedToken.revoked) {
      throw AUTH_ERRORS.REFRESH_REVOKED();
    }

    if (storedToken.expiresAt < new Date()) {
      storedToken.revoked = true;
      await storedToken.save({ transaction: t });
      return null;
    }

    const user = await User.findByPk(payload.sub, { transaction: t });
    if (!user) return null;

    // Rotación
    storedToken.revoked = true;
    storedToken.lastUsedAt = new Date();
    await storedToken.save({ transaction: t });

    const newRefreshToken = generateRefreshToken(user.id);

    await RefreshToken.create(
      {
        tokenHash: hashRefreshToken(newRefreshToken),
        userId: user.id,
        expiresAt: calculateExpiryDate(AUTH_CONFIG.REFRESH_TOKEN_DAYS),
        ipAddress: storedToken.ipAddress,
        userAgent: storedToken.userAgent,
        lastUsedAt: new Date(),
      },
      { transaction: t },
    );

    await pruneRefreshTokens(user.id, AUTH_CONFIG.MAX_REFRESH_TOKENS, t);

    const newAccessToken = generateAccessToken(user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      userId: user.id,
    };
  });
};

export const logout = async (refreshToken) => {
  if (!refreshToken) return;

  const { valid, payload } = verifyRefreshToken(refreshToken);
  if (!valid) return null;

  const tokenHash = hashRefreshToken(refreshToken);

  await RefreshToken.update({ revoked: true }, { where: { tokenHash } });
  return payload.sub;
};
