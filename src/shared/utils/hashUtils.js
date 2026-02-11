import crypto from "crypto";
import { config } from "../config/env.js";

export const hashRefreshToken = (token) => {
  return crypto
    .createHmac("sha256", config.REFRESH_TOKEN_SECRET)
    .update(token, "utf8")
    .digest("hex");
};
