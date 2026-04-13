const express = require('express');
const app = express();
const path = require("path");
const connectDB = require("./config/db")
const usersRouter = require("./routes/userRoutes")

const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const hpp = require("hpp");
const morgan = require("morgan");
const logger = require("./utils/logger");
const { limiter } = require("./middlewares/rateLimiter");
const errorHandler = require("./middlewares/errorMiddleware");
const AppError = require("./utils/AppError");
const compression = require("compression");

//Farmers Routes
const farmerProductRoutes = require("./routes/farmer/productRoutes")
const farmerMarketRoutes = require("./routes/farmer/farmerMarketRoutes")
const farmerCategoryRoutes = require("./routes/farmer/farmerCategoryRoutes")
const farmerOrderRoutes = require("./routes/farmer/farmerOrderRoutes")

//Admin Routes
const adminMarketRoutes = require("./routes/admin/adminMarketRoutes")
const adminCategoryRoutes = require("./routes/admin/adminCategoryRoutes")
const adminProductRoutes = require("./routes/admin/adminProductRoutes")
const adminOrderRoutes = require("./routes/admin/adminOrderRoutes")

//Global Product Routes
const globalProductRoutes = require("./routes/globalProductRoutes")
const profileRoutes = require("./routes/profileRoutes")

//Customer Routes
const customerOrderRoutes = require("./routes/customer/customerOrderRoutes")
const customerCartRoutes = require("./routes/customer/customerCartRoutes")
const customerFavoriteRoutes = require("./routes/customer/favoriteRoutes")
const suggestedRoutes = require("./routes/customer/suggestedRoutes")
const customerProfileRoutes = require("./routes/customer/customerProfileRoutes")
const aiRoutes = require("./routes/aiRoutes");
const logisticsRoutes = require("./routes/logisticsRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const reportRoutes = require("./routes/reportRoutes");

//Cron Jobs
require("./cron/orderCleanupCron")


//Security: HTTP Headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow images to be loaded from different port
}));

//Performance: GZIP Compression
app.use(compression());

//Cors Setup
const cors = require("cors")
const whitelist = [
    process.env.CLIENT_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:4173",
    "http://localhost:4174",
    "http://192.168.1.74:5173", // Mobile access via network IP
    "https://krishibyawastha.com"
];
let corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin || whitelist.indexOf(origin) !== -1 || origin.startsWith("capacitor://")) {
            callback(null, true)
        } else {
            console.log("Blocked by CORS:", origin);
            callback(new Error('Not allowed by CORS'))
        }
    },
    credentials: true,
}
app.use(cors(corsOptions));

//Logging with Morgan + Winston
const morganFormat = ":method :url :status :response-time ms";
app.use(
    morgan(morganFormat, {
        stream: {
            write: (message) => {
                const logObject = {
                    method: message.split(" ")[0],
                    url: message.split(" ")[1],
                    status: message.split(" ")[2],
                    responseTime: message.split(" ")[3],
                };
                logger.info(JSON.stringify(logObject));
            },
        },
    })
);

//Rate Limiting
app.use("/api", limiter);

//Connect Db part
connectDB()

//Accept Json in request
app.use(express.json({ limit: "10kb" })); // Body limit

//Security: Sanitize data
// app.use(mongoSanitize());

// Security: Prevent Parameter Pollution
// app.use(hpp());


app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//Routes part
app.use("/api/auth", usersRouter)
app.use("/api/products", globalProductRoutes)
app.use("/api/profile", profileRoutes)


//Farmer  Routes
app.use("/api/farmer/products", farmerProductRoutes)
app.use("/api/farmer/market", farmerMarketRoutes)
app.use("/api/farmer/category", farmerCategoryRoutes)
app.use("/api/farmer/orders", farmerOrderRoutes)

//Admin Routes
app.use("/api/admin/market", adminMarketRoutes)
app.use("/api/admin/category", adminCategoryRoutes)
app.use("/api/admin/products", adminProductRoutes)
app.use("/api/admin/orders", adminOrderRoutes)

//Customer Routes
app.use("/api/customer/cart", customerCartRoutes)
app.use("/api/customer/orders", customerOrderRoutes)
app.use("/api/customer/favorites", customerFavoriteRoutes)
app.use("/api/customer/suggested", suggestedRoutes)
app.use("/api/customer/profile", customerProfileRoutes)
app.use("/api/ai", aiRoutes);
app.use("/api/logistics", logisticsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/reports", reportRoutes);

// Handle Undefined Routes
app.all(/(.*)/, (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
