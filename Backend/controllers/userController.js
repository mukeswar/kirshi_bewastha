const User = require("../models/User")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const nodemailer = require("nodemailer")

//Registration COntroller
exports.registerUser = async (req, res) => {
    try {
        const { email, name, password, role, phone } = req.body;

        const allowedRoles = ["farmer", "customer"];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Only farmer or customer registration is allowed.",
            });
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: "Email already in use",
            });
        }

        // ✅ username with 2 random digits
        const emailPrefix = email.split("@")[0].toLowerCase();
        const randomTwoDigits = Math.floor(10 + Math.random() * 90);
        let baseUsername = `${emailPrefix}${randomTwoDigits}`;
        let username = baseUsername;
        let count = 1;

        while (await User.findOne({ username })) {
            username = `${baseUsername}${count}`;
            count++;
        }

        const hashedPass = await bcrypt.hash(password, 10);
        const citizenship = req.file?.path;

        const newUser = new User({
            username,
            name,
            email,
            password: hashedPass,
            role,
            citizenship,
            phone,
        });

        await newUser.save();

        return res.status(200).json({
            success: true,
            message: `Registration successful. Your username is ${username}`,
            data: {
                id: newUser._id,
                username: newUser.username,
                role: newUser.role,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};



// Login Controller
exports.loginUser = async (req, res) => {
    const { email, password, username } = req.body
    if (!password || (!email && !username)) {
        return res.status(400).json(
            {
                "success": false,
                "message": "Missing field"
            }
        )
    }
    try {
        const getUser = await User.findOne(
            {
                $or: [{ "email": email }, { "username": username }]
            }
        )

        if (!getUser) {
            return res.status(400).json(
                { "success": false, "message": "User not found" }
            )


        }

        const passwordCheck = await bcrypt.compare(password, getUser.password)
        if (!passwordCheck) {
            return res.status(400).json(
                { "success": false, "message": "Invalid Credentials" }
            )

        }

        const payload = {
            "_id": getUser._id,
            "email": getUser.email,
            "username": getUser.username,
            "name": getUser.name,

        }

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" })
        return res.status(200).json(
            {
                "success": true,
                "message": "Login Successful",
                "data": getUser,
                "token": token
            }
        )

    } catch (error) {
        return res.status(500).json(
            { "success": false, "message": "Server error" }
        )
    }
}

const transporter = nodemailer.createTransport(
    {
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    }
)

exports.sendResetLink = async (req, res) => {
    const { email } = req.body
    try {
        const user = await User.findOne({ email })
        if (!user) return res.status(404).json({
            success: false,
            message: "User not"
        })
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" })
        const resetUrl = process.env.CLIENT_URL + "/reset/password/" + token
        const mailOptions = {
            from: `"My App" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Reset your password",
            html: `<p>Reset your password.. ${resetUrl}</p>`
        }
        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                console.log(err);
                return res.status(403).json({
                    success: false,
                    message: "Failed"
                })
            }
            if (info) console.log(info);
            return res.status(200).json({
                success: true,
                message: "Success"
            })
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Server error"
        })
    }
}

exports.resetPassword = async (req, res) => {
    const { token } = req.params
    const { password } = req.body

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const hased = await bcrypt.hash(password, 10)

        await User.findByIdAndUpdate(decoded.id, { password: hased })
        return res.status(200).json({ sucess: true, message: "Password updated" })
    } catch (error) {
        return res.status(500).json(
            { "success": false, "message": "Server error/Token invalid" }
        )
    }
}
