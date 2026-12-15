import { validationResult } from "express-validator";
import { errorResponse } from "../utils/apiResponse.js";

// QUAL-01: Return only the first error per field to avoid duplicate/redundant error messages
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }
  
  // Use onlyFirstError option to return only the first error per field
  const errors = result.array({ onlyFirstError: true });
  
  return errorResponse(res, "Validation failed", 422, { errors });
}
