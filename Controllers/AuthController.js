const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require("../models/User");
const nodemailer = require('nodemailer');
const randomstring = require('randomstring');
const config = require('../Config/config');

const sendResetPassword = async (name, email, token) => {
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587, 
            secure: false,
            requireTLS: true,
            auth: {
                user: config.emailUser,
                pass: config.password
            }

        })
        const mailOptions = {
            from: config.emailUser,
            to: email,
            subject: 'For Reset Password',
            html: '<p>Hi ' + name + ', Please click here to <a href="http://localhost:3000/auth/reset-password?token=' + token + '">Reset your password</a></p>'
        }
        transporter.sendMail(mailOptions, function (error, info) {
            if (error) {
                console.log("Error", error);

            } else {
                console.log("Email has been sent:- ", info.response);
            }
        })
    } catch (error) {
        console.error("sendResetPassword error", error);
    }
}
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await UserModel.findOne({ email });
        if (user) {
            return res.status(409)
                .json({ message: 'User is already exist, you can login', success: false });
        }
        const userModel = new UserModel({ name, email, password });
        userModel.password = await bcrypt.hash(password, 10);
        await userModel.save();
        res.status(201)
            .json({
                message: "Signup successfully",
                success: true
            })
    } catch (err) {
        console.error("signup error", err);
        if (err && err.code === 11000) {
            return res.status(409).json({ message: 'User already exists', success: false });
        }
        res.status(500).json({
            message: "Internal server error",
            success: false
        })
    }
}


const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        const errorMsg = 'Auth failed email or password is wrong';
        if (!user) {
            return res.status(403)
                .json({ message: errorMsg, success: false });
        }
        const isPassEqual = await bcrypt.compare(password, user.password);
        if (!isPassEqual) {
            return res.status(403)
                .json({ message: errorMsg, success: false });
        }
        const jwtToken = jwt.sign(
            { email: user.email, _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        )

        res.status(200)
            .json({
                message: "Login Success",
                success: true,
                jwtToken,
                email,
                name: user.name
            })
    } catch (err) {
        res.status(500)
            .json({
                message: "Internal server errror",
                success: false
            })
    }
}

const forgetPass = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "Email is not registered", success: false });
        }
        const token = randomstring.generate();
        await UserModel.updateOne({ email }, { $set: { token } });
        await sendResetPassword(user.name, user.email, token);
        return res.status(200).json({ message: "Please check your email to reset your password", success: true });
    } catch (error) {
        console.error("forgetPass error", error);
        res.status(500).json({ message: "Internal server error", success: false });
    }
}

const getAllUsers = async (_req, res) => {
    try {
        const users = await UserModel.find({}, { password: 0, token: 0, __v: 0, _id: 0 });
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        console.error("getAllUsers error", error);
        res.status(500).json({ message: "Internal server error", success: false });
    }
}

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await UserModel.findOne(
            { shortId: id },
            { password: 0, token: 0, __v: 0, _id: 0 }
        );
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error("getUserById error", error);
        res.status(500).json({ message: "Internal server error", success: false });
    }
}

module.exports = {
    signup,
    login,
    forgetPass,
    getAllUsers,
    getUserById
}