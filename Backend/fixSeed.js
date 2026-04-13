const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
require("dotenv").config();

const users = [
    {
        username: "admin",
        email: "admin@gmail.com",
        password: "password123",
        role: "admin",
        phone: "9800000000",
        isVerified: true,
        isActive: true
    },
    {
        username: "farmer",
        email: "farmer@gmail.com",
        password: "password123",
        role: "farmer",
        phone: "9811111111",
        isVerified: true,
        isActive: true
    },
    {
        username: "customer",
        email: "customer@gmail.com",
        password: "password123",
        role: "customer",
        phone: "9822222222",
        isVerified: true,
        isActive: true
    }
];

const fixSeed = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        
        console.log("Clearing existing users...");
        await User.deleteMany({});
        
        console.log("Seeding fresh credentials...");
        for (const u of users) {
            const hashedPassword = await bcrypt.hash(u.password, 10);
            const newUser = new User({
                ...u,
                password: hashedPassword
            });
            await newUser.save();
            console.log(`✅ Created ${u.role}: ${u.email} (Password: ${u.password})`);
        }

        console.log("\n🚀 All roles seeded successfully!");
        const allUsers = await User.find({}, { username: 1, email: 1, role: 1 });
        console.log("Current Users in DB:", allUsers);
        
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding Error:", error);
        process.exit(1);
    }
};

fixSeed();
