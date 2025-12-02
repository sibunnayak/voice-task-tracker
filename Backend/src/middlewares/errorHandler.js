import logger from "../config/logger.js";

export const notFound = (req, res, next) => {
  logger.warn("Route not found", {
    method: req.method,
    url: req.originalUrl,
  });
  res.status(404).json({ message: "Route not found" });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  logger.error("Unhandled error", {
    statusCode,
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    body: req.body,
    query: req.query,
    params: req.params,
  });

  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};
