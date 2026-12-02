import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";
export function notFoundHandler(req, _res, next) {
    next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
export function errorHandler(err, _req, res, _next) {
    const isApiError = err instanceof ApiError;
    const statusCode = isApiError ? err.statusCode : 500;
    const message = isApiError ? err.message : "Internal server error";
    if (statusCode >= 500) {
        logger.error(message, err);
    }
    res.status(statusCode).json({
        success: false,
        message,
        ...(env.NODE_ENV === "development" && !isApiError
            ? { stack: err?.stack }
            : {}),
    });
}
//# sourceMappingURL=errorHandler.js.map