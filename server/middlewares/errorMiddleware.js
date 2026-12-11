export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const candidate = err.statusCode || err.status;
  const statusCode = Number.isInteger(candidate) && candidate >= 400 && candidate <= 599 ? candidate : 500;
  if (statusCode >= 500) console.error('[Request failed]', statusCode);
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal Server Error' : 'Request could not be processed',
  });
};
