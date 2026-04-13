const User = require("../models/User");

exports.getMyProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId).select(
            "username name email role phone location profilePic isVerified createdAt"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
