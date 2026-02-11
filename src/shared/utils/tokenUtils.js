import jwt from "jsonwebtoken";
import crypto from "crypto";
import { AUTH_CONFIG } from "../config/authConfig.js";
import { config } from "../config/env.js";

const {
  ACCESS_TOKEN_EXPIRES,
  REFRESH_TOKEN_EXPIRES,
  JWT_ISSUER,
  JWT_AUDIENCE,
} = AUTH_CONFIG;

// ACCESS TOKEN
export const generateAccessToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    config.ACCESS_TOKEN_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRES,
      algorithm: "HS256",
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );

export const verifyAccessToken = (token) => {
  try {
    return {
      valid: true,
      payload: jwt.verify(token, config.ACCESS_TOKEN_SECRET, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }),
    };
  } catch (err) {
    return { valid: false, error: err.name };
  }
};

// REFRESH TOKEN
export const generateRefreshToken = (userId) =>
  jwt.sign(
    {
      sub: userId,
      jti: crypto.randomUUID(),
    },
    config.REFRESH_TOKEN_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRES,
      algorithm: "HS256",
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );

export const verifyRefreshToken = (token) => {
  try {
    return {
      valid: true,
      payload: jwt.verify(token, config.REFRESH_TOKEN_SECRET, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }),
    };
  } catch (err) {
    return { valid: false, error: err.name };
  }
};
