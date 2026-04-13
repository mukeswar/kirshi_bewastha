const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "error";

    // Log the error
    logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

    // Dev environment: Send full error details
    if (process.env.NODE_ENV === "development") {
        res.status(err.statusCode).json({
            success: false,
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack,
        });
    } else {
        // Production: Don't leak stack traces
        if (err.isOperational) {
            res.status(err.statusCode).json({
                success: false,
                status: err.status,
                message: err.message,
            });
        } else {
            // Programming or other unknown error: don't leak details
            console.error("ERROR 💥", err);
            res.status(500).json({
                success: false,
                status: "error",
                message: "Something went wrong!",
            });
        }
    }
};

module.exports = errorHandler;
