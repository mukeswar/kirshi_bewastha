const cron = require("node-cron");
const Order = require("../models/Order");

const DAY = 24 * 60 * 60 * 1000;

cron.schedule("0 3 * * *", async () => {
    try {
        const now = new Date();

        // ❌ Pending / Accepted / Processing → delete after 3 days
        const threeDaysAgo = new Date(now.getTime() - 3 * DAY);

        // ❌ Rejected → delete after 7 days
        const sevenDaysAgo = new Date(now.getTime() - 7 * DAY);

        // ❌ Delivered → delete after 30 days
        const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY);

        await Order.deleteMany({
            status: { $in: ["pending", "accepted", "processing", "cancelled"] },
            createdAt: { $lt: threeDaysAgo }
        });

        await Order.deleteMany({
            status: "rejected",
            updatedAt: { $lt: sevenDaysAgo }
        });

        await Order.deleteMany({
            status: "delivered",
            deliveredAt: { $lt: thirtyDaysAgo }
        });

        console.log("✅ Order cleanup cron executed successfully");

    } catch (error) {
        console.error("❌ Order cleanup cron error:", error);
    }
});
