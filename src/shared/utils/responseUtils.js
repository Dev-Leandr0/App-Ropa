export const ok = (res, { status = 200, message = "OK", data = {} } = {}) =>
  res.status(status).json({
    success: true,
    message,
    data,
  });
