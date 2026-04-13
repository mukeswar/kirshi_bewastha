const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
require("dotenv").config();

const users = [
    {
        username: "mukeshadmin",
        email: "mukeshadmin@gmail.com",
        password: "Mukesh@123",
        role: "admin",
        phone: "9800000000",
        isVerified: true,
        isActive: true
    },
    {
        username: "farmer_test",
        email: "farmer@gmail.com",
        password: "Farmer@123",
        role: "farmer",
        phone: "9811111111",
        isVerified: true,
        isActive: true
    },
    {
        username: "customer_test",
        email: "customer@gmail.com",
        password: "Customer@123",
        role: "customer",
        phone: "9822222222",
        isVerified: true,
        isActive: true
    },
    {
        username: "delivery_test",
        email: "delivery@gmail.com",
        password: "Delivery@123",
        role: "delivery_partner",
        phone: "9833333333",
        isVerified: true,
        isActive: true
    }
];

const seedAllRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB:", process.env.MONGODB_URI);

        for (const userData of users) {
            const existingUser = await User.findOne({ email: userData.email });
            if (existingUser) {
                console.log(`User ${userData.email} already exists. Skipping.`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(userData.password, 10);
            const newUser = new User({
                ...userData,
                password: hashedPassword
            });

            await newUser.save();
            console.log(`Created ${userData.role}: ${userData.email}`);
        }

        console.log("Seeding complete!");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding users:", error);
        process.exit(1);
    }
};

seedAllRoles();
