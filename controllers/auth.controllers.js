import { OTP } from "../models/otp.model.js";
import { BAD_REQUEST, CustomError, NOT_FOUND, UNAUTHINTICATED, UNAUTHORIZED } from "../error/error.js"
import sendEmail from "../services/mailer.services.js";
import { User } from "../models/user.model.js";
import { sendSuccess } from "../utils/responses.utils.js";
import { verifyJwt } from "../utils/verifyJwt.utils.js";
import crypto from "crypto"


export const signup = async (req, res) => {
    const { name, email, password } = req.body;

    const user = await User.findOne({ email });
    if (user) {
        throw new NOT_FOUND("Email already exist")
    }

    const newStudent = {
        name,
        email,
        password
    }

    const student = await User.create(newStudent);

    const otp = crypto.randomInt(
        100000,
        1000000
    )

    await OTP.create({
        otp,
        createdBy: student._id
    })

    sendEmail({
        to: student.email,
        subject: "Email OTP",
        text: `Your Otp is ${otp}`
    })

    sendSuccess({
        res,
        message: "User account created successfully"
    })
}

export const verifyEmailOtp = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        throw new NOT_FOUND("Email is not registered")
    }

    const existingOtp = await OTP.findOne({ createdBy: user._id })

    if (!existingOtp) {
        throw new NOT_FOUND("otp not found")
    }

    if (existingOtp.otpType !== "email_verification") {
        throw new BAD_REQUEST("user does not have otp for email verification")
    }

    if (existingOtp.maxAttempts >= 3) {
        await OTP.deleteOne({ _id: existingOtp._id });
        throw new UNAUTHORIZED("max otp verification limit reached. try new one")
    }

    const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
    const fiveMin = 5 * 60 * 1000;

    if (otpAge > fiveMin) {
        await OTP.deleteOne({ _id: existingOtp._id });
        throw new UNAUTHORIZED("Otp has expired")
    }

    if (existingOtp.otp !== otp) {
        existingOtp.maxAttempts += 1;
        await existingOtp.save()
        throw new BAD_REQUEST("Invalid Otp")
    }

    await OTP.deleteOne({ _id: existingOtp._id });

    user.isVerified = true;
    if (user.accountStatus === "inactive") {
        user.accountStatus = "active"
    }
    await user.save();


    sendSuccess({
        res,
        message: "Email verified successfully"
    })
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email })
    if (!user) {
        throw new UNAUTHORIZED("Invalid email or password")
    }

    const isValidPass = await user.comparePassword(password);
    if (!isValidPass) {
        throw new UNAUTHORIZED("Invalid email or password")
    }

    if (!user.isVerified) {
        const existingOtp = await OTP.findOne({ createdBy: user._id })
        if (existingOtp) {

            if (existingOtp.otpType === "email_verification") {
                const fiveMin = 5 * 60 * 1000;
                const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

                if (otpAge < fiveMin) {
                    return sendSuccess({
                        res,
                        message: "Verify your email.Otp is sent to the email"
                    })
                }
                await OTP.deleteOne({ _id: existingOtp._id })
            }
        }
        const otp = crypto.randomInt(100000, 1000000);
        await OTP.create({
            otp,
            createdBy: user._id
        })

        sendEmail({
            to: user.email,
            subject: "Email OTP",
            text: `Your Otp is ${otp}`
        })

        sendSuccess({
            res,
            message: "OTP is sent to the email"
        })
    }

    const payload = {
        userId: user._id,
        name: user.name,
        role: user.role
    }

    const accessToken = user.createJwt(payload, "accessToken");
    const refreshToken = user.createJwt(payload, "refreshToken");

    user.refreshToken = refreshToken;
    await user.save();

    sendSuccess({
        res,
        message: "User Logged in successfully",
        data: {
            name: user.name,
            email: user.email,
            isVerified: user.isVerified,
            role: user.role,
            accountStatus: user.accountStatus,
            accessToken,
            refreshToken
        }
    })

}

export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        throw new UNAUTHORIZED("This email is not registered")
    }

    const existingOtp = await OTP.findOne({ createdBy: user._id })
    if (existingOtp) {

        if (existingOtp.otpType === "password_recovery") {

            const fiveMin = 5 * 60 * 1000;
            const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

            if (otpAge < fiveMin) {
                return sendSuccess({
                    res,
                    message: "Email is already sent to the email"
                })
            }
            await OTP.deleteOne({ _id: existingOtp._id })
        }
    }
    const otp = crypto.randomInt(100000, 1000000);
    await OTP.create({
        otp,
        createdBy: user._id,
        otpType: "password_recovery"
    })

    sendEmail({
        to: user.email,
        subject: "Password recovery OTP",
        text: `Your Otp is ${otp}`
    })

    return sendSuccess({
        res,
        message: "Password recovery Email is sent to the email"
    })

}

export const verifyForgotPasswordOtp = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        throw new UNAUTHORIZED("This email is not registered")
    }

    const existingOtp = await OTP.findOne({ createdBy: user._id })

    if (!existingOtp) {
        throw new NOT_FOUND("Invalid OTP");
    }

    if (existingOtp.otpType !== "password_recovery") {
        throw new BAD_REQUEST("No otp for password recovery.")
    }

    if (existingOtp.maxAttempts >= 3) {
        throw new BAD_REQUEST("max otp varification limit reached!")
    }

    const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
    const fiveMin = 5 * 60 * 1000;

    if (otpAge > fiveMin) {
        await OTP.deleteOne({ _id: existingOtp._id });
        throw new UNAUTHORIZED("Otp has expired")
    }

    if (existingOtp.otp !== otp) {
        existingOtp.maxAttempts += 1;
        await existingOtp.save();
        throw new BAD_REQUEST("Invalid OTP")
    }

    sendSuccess({
        res,
        message: "Password recovery otp verified successfully",
    })
}

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword, confirmNewPassword } = req.body;

    const user = await User.findOne({ email })
    if (!user) {
        throw new BAD_REQUEST("Email is not registered");
    }

    const isSamePass = await user.comparePassword(newPassword)
    if (isSamePass) {
        throw new BAD_REQUEST("New password should be different from old password")
    }

    const existingOtp = await OTP.findOne({ createdBy: user._id })
    if (!existingOtp) {
        throw new NOT_FOUND("No otp found")
    }

    if (existingOtp.otpType !== "password_recovery") {
        throw new BAD_REQUEST("No otp for password recovery.")
    }

    if (existingOtp.maxAttempts >= 3) {
        throw new BAD_REQUEST("max otp varification limit reached!")
    }

    const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
    const fiveMin = 5 * 60 * 1000;

    if (otpAge > fiveMin) {
        await OTP.deleteOne({ _id: existingOtp._id });
        throw new UNAUTHORIZED("Otp has expired")
    }

    if (existingOtp.otp !== otp) {
        existingOtp.maxAttempts += 1;
        await existingOtp.save();
        throw new BAD_REQUEST("Invalid OTP")
    }

    await existingOtp.deleteOne({ _id: existingOtp._id })


    if (newPassword === confirmNewPassword) {
        user.password = newPassword;
        await user.save();
    } else {
        throw new BAD_REQUEST("new password and confirm new password shold be same")
    }

    sendEmail({
        to: user.email,
        subject: "Password changed",
        text: "Your account password has been changed successfully"
    })

    sendSuccess({
        res,
        message: "Password changes successfully"
    })
}

export const resendOtp = async (req, res) => {
    const { email, otpType } = req.body;

    const user = await User.findOne({ email })
    if (!user) {
        throw new UNAUTHINTICATED("Email is not registered")
    }

    const existingOtp = await OTP.findOne({ createdBy: user._id })
    if (existingOtp) {
        const oneMin = 1 * 60 * 1000;
        const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

        if (otpAge < oneMin) {
            return sendSuccess({
                res,
                message: "Otp is already sent to email"
            })
        }
        await OTP.deleteOne({ _id: existingOtp._id })
    }

    const newOtp = crypto.randomInt(100000, 1000000);
    await OTP.create({
        otp: newOtp,
        createdBy: user._id,
        otpType
    })

    sendEmail({
        to: user.email,
        subject: "Resend OTP",
        text: `Your otp for password reset is ${newOtp}`
    })

    return sendSuccess({
        res,
        message: "Otp is sent to the email"
    })
}

export const logout = async (req, res) => {

    const { userId } = req.user;

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: { refreshToken: null } },
    );

    if (!user) {
        throw new NOT_FOUND("User not found")
    }

    sendSuccess({
        res,
        message: "User logout successfully"
    })
}

//this endpoint will be hit by frontend when access token expired on 403 response
export const refreshAccessToken = async (req, res, next) => {
    try {
        let refreshToken = null;

        if (req.signedCookies && req.signedCookies.refreshToken) {
            refreshToken = req.signedCookies.refreshToken;
        }

        else if (req.headers['x-refresh-token']) {
            refreshToken = req.headers['x-refresh-token'];
        }

        if (!refreshToken) {
            return next(new UNAUTHINTICATED("Refresh token missing"));
        }

        let payload;
        try {
            payload = verifyJwt(refreshToken);
        } catch (error) {
            return next(new UNAUTHINTICATED("Invalid refresh token"));
        }

        const user = await User.findOne({
            _id: payload.userId,
            refreshToken: refreshToken 
        });

        if (!user) {
            return next(new UNAUTHINTICATED("Invalid refresh token or session expired"));
        }

        const newPayload = {
            userId: user._id,
            name: user.name,
            role: user.role,
        };

        const newAccessToken = user.createJwt(newPayload, "accessToken");

        if (req.signedCookies) {
            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                signed: true,
                maxAge: 10 * 60 * 1000,
                sameSite: "lax"
            };

            res.cookie("accessToken", newAccessToken, cookieOptions);
        }

        let token;
        if (!req.signedCookies) {
            token = newAccessToken
        }

        sendSuccess({
            res,
            message: "Token successfully rotated",
            data: token ? token : null
        });

    } catch (error) {
        next(error);
    }
};


//admin auth...
export const createSuperAdmin = async (req, res) => {
    const { name, email, password } = req.body;

    const isAdminExist = await User.findOne({ email, role: "admin" })
    if (isAdminExist) {
        throw new BAD_REQUEST("Admin already exist")
    }

    const user = await User.create({
        name,
        email,
        password,
        role: "admin",
        accountStatus: "active"
    });

    sendSuccess({
        res,
        message: "Super admin created successfully"
    });
}

export const adminLogin = async (req, res) => {
    const { email, password } = req.body;

    const superAdmin = await User.findOne({ email, role: "admin" })
    if (!superAdmin) {
        throw new BAD_REQUEST("Invalid email or password")
    }

    const isValidPass = await superAdmin.comparePassword(password);
    if (!isValidPass) {
        throw new BAD_REQUEST("Invalid email or password")
    }

    const payload = {
        userId: superAdmin._id,
        email: superAdmin.email,
        role: superAdmin.role
    }

    const accessToken = superAdmin.createJwt(payload, "accessToken")
    const refreshToken = superAdmin.createJwt(payload, "refreshToken")

    superAdmin.refreshToken = refreshToken
    await superAdmin.save();

    const cookiesOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 5 * 24 * 60 * 60 * 1000,
        signed: true,
        sameSite: 'lax'
    }

    res.cookie("accessToken", accessToken, { ...cookiesOptions, maxAge: 10 * 60 * 1000 })
    res.cookie("refreshToken", refreshToken, cookiesOptions)

    sendSuccess({
        res,
        message: "Super Admin Logged In successfully",
        data: {
            name: superAdmin.name,
            email: superAdmin.email,
            role: superAdmin.role,
            accountStatus: superAdmin.accountStatus,
        }
    })

}

export const adminLogout = async (req, res) => {

    const { userId } = req.user;

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: { refreshToken: null } },
    );

    const clearOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        signed: true,
        sameSite: 'lax'
    }

    res.clearCookie("accessToken", clearOptions)
    res.clearCookie("refreshToken", clearOptions)

    sendSuccess({
        res,
        message: "Admin logged out successfully"
    })
}