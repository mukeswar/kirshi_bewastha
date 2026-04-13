const winston = require("winston");
const path = require("path");

// Define log levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

// Define log format
const format = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
    winston.format.colorize({ all: true }),
    winston.format.printf(
        (info) => `${info.timestamp} ${info.level}: ${info.message}`
    )
);

// Create the logger instance
const logger = winston.createLogger({
    levels,
    format,
    transports: [
        // Print to console
        new winston.transports.Console(),
        // Save errors to error.log
        new winston.transports.File({
            filename: path.join(__dirname, "../logs/error.log"),
            level: "error",
            format: winston.format.uncolorize(),
        }),
        // Save all logs to combined.log
        new winston.transports.File({
            filename: path.join(__dirname, "../logs/combined.log"),
            format: winston.format.uncolorize(),
        }),
    ],
});

module.exports = logger;
