import { errorResponse } from "../utils/apiResponse.js";
import { logger } from "../config/logger.js";

export function notFound(req, res) {
  return errorResponse(res, `Route not found: ${req.originalUrl}`, 404);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  logger.error(error);
  
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message;

  // QUAL-04: Fix CORS rejection status code - return 403 instead of 500
  if (error.message && error.message.includes("CORS blocked")) {
    statusCode = 403;
    message = "CORS policy: Access denied from this origin";
  }

  // QUAL-05: Fix malformed JSON error messages - catch and return generic message
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  // QUAL-06: Improve session expired error messages - distinguish different JWT errors
  if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your session has expired. Please log in again.";
  } else if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token. Please log in again.";
  } else if (error.name === "NotBeforeError") {
    statusCode = 401;
    message = "Token is not yet valid. Please log in again.";
  }

  // Default to generic message for 500 errors to avoid leaking internal details
  if (statusCode === 500 && !error.statusCode) {
    message = "Internal server error";
  }

  return errorResponse(res, message, statusCode, {}, { path: req.originalUrl });
}
