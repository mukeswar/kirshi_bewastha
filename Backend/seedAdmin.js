const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
require("dotenv").config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const adminEmail = "mukeshadmin@gmail.com";
        const adminPassword = "Mukesh@123";

        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log("Admin user already exists");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const newAdmin = new User({
            username: "mukeshadmin",
            email: adminEmail,
            password: hashedPassword,
            role: "admin",
            phone: "9800000000", // Default phone as it is required
            isVerified: true,
            isActive: true
        });

        await newAdmin.save();
        console.log("Admin user created successfully");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding admin:", error);
        process.exit(1);
    }
};

seedAdmin();
