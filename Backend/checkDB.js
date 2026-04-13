const mongoose = require("mongoose");
const User = require("./models/User");
require("dotenv").config();

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const users = await User.find({}, { password: 0 }); // Don't show hashed passwords
        console.log("Users in DB:", JSON.stringify(users, null, 2));
        process.exit(0);
    } catch (error) {
        console.error("Error checking users:", error);
        process.exit(1);
    }
};

checkUsers();
