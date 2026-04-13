const bcrypt = require("bcrypt");
const User = require("../../models/User");

exports.updateCustomerProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        const {
            name,
            username,
            password,
            location
        } = req.body;

        const updates = {};

        // ✅ Name
        if (name) {
            updates.name = name.trim();
        }

        // ✅ Username
        if (username) {
            const existingUser = await User.findOne({
                username,
                _id: { $ne: userId }
            });

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "Username already taken"
                });
            }

            updates.username = username.trim();
        }

        // ✅ Location
        if (location) {
            updates.location = {
                district: location.district || "",
                municipality: location.municipality || ""
            };
        }

        // ✅ Password
        if (password) {
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters"
                });
            }

            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(password, salt);
        }

        // ✅ Profile picture (from multer upload)
        if (req.file) {
            updates.profilePic = `/uploads/${req.file.filename}`;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
