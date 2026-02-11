import AuditLog from "../models/AuditLog.js";

export const logEvent = async ({
  action,
  userId = null,
  resource,
  resourceId = null,
  requestId,
  ip,
  userAgent,
  metadata = null,
}) => {
  return AuditLog.create({
    action,
    userId,
    resource,
    resourceId,
    requestId,
    ipAddress: ip,
    userAgent,
    metadata,
  });
};
