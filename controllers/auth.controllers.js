import { OTP } from "../models/otp.model.js";
import {
  BAD_REQUEST,
  CustomError,
  INTERNAL_SERVER_ERROR,
  NOT_FOUND,
  UNAUTHINTICATED,
  UNAUTHORIZED,
} from "../error/error.js";
import sendEmail from "../services/mailer.services.js";
import { User } from "../models/user.model.js";
import { sendSuccess } from "../utils/responses.utils.js";
import { verifyJwt } from "../utils/verifyJwt.utils.js";
import crypto from "node:crypto";

export const signup = async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.findOne({ email });
  if (user) {
    throw new BAD_REQUEST("Email already exist");
  }

  const newStudent = {
    name,
    email,
    password,
  };

  const student = await User.create(newStudent);

  const otp = crypto.randomInt(100000, 1000000);

  await OTP.create({
    otp,
    createdBy: student._id,
  });

  try {
    await sendEmail({
      to: student.email,
      subject: "Email OTP",
      text: `Your Otp is ${otp}`,
    });
  } catch (error) {
    await User.findByIdAndDelete(student._id);
    await OTP.deleteOne({ createdBy: student._id });
    throw new INTERNAL_SERVER_ERROR(
      "Failed to send verification email. Please try again.",
    );
  }

  sendSuccess({
    res,
    message: "User account created successfully",
  });
};

export const verifyEmailOtp = async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new NOT_FOUND("Email is not registered");
  }

  const existingOtp = await OTP.findOne({ createdBy: user._id });

  if (!existingOtp) {
    throw new NOT_FOUND("otp not found");
  }

  if (existingOtp.otpType !== "email_verification") {
    throw new BAD_REQUEST("user does not have otp for email verification");
  }

  if (existingOtp.maxAttempts >= 3) {
    await OTP.deleteOne({ _id: existingOtp._id });
    throw new UNAUTHORIZED("max otp verification limit reached. try new one");
  }

  const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
  const fiveMin = 5 * 60 * 1000;

  if (otpAge > fiveMin) {
    await OTP.deleteOne({ _id: existingOtp._id });
    throw new UNAUTHORIZED("Otp has expired");
  }

  if (existingOtp.otp.toString() !== otp.toString()) {
    existingOtp.maxAttempts += 1;
    await existingOtp.save();
    throw new BAD_REQUEST("Invalid Otp");
  }

  await OTP.deleteOne({ _id: existingOtp._id });

  user.isVerified = true;
  if (user.accountStatus === "inactive") {
    user.accountStatus = "active";
  }
  await user.save();

  sendSuccess({
    res,
    message: "Email verified successfully",
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new UNAUTHORIZED("Invalid email or password");
  }

  const isValidPass = await user.comparePassword(password);
  if (!isValidPass) {
    throw new UNAUTHORIZED("Invalid email or password");
  }

  if (!user.isVerified) {
    const existingOtp = await OTP.findOne({ createdBy: user._id });
    if (existingOtp) {
      if (existingOtp.otpType === "email_verification") {
        const fiveMin = 5 * 60 * 1000;
        const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

        if (otpAge < fiveMin) {
          return sendSuccess({
            res,
            message: "Verify your email.Otp is sent to the email",
          });
        }
        await OTP.deleteOne({ _id: existingOtp._id });
      }
    }
    const otp = crypto.randomInt(100000, 1000000);
    await OTP.create({
      otp,
      createdBy: user._id,
    });

    try {
      await sendEmail({
        to: user.email,
        subject: "Email OTP",
        text: `Your Otp is ${otp}`,
      });
    } catch (error) {
      console.log(error.message);
    }

    return sendSuccess({
      res,
      message:
        "Your account is unverified. A new OTP has been sent to your email.",
    });
  }

  const payload = {
    userId: user._id,
    name: user.name,
    role: user.role,
  };

  const accessToken = user.createJwt(payload, "accessToken");
  const refreshToken = user.createJwt(payload, "refreshToken");

  user.refreshToken = refreshToken;
  await user.save();

  return sendSuccess({
    res,
    message: "User Logged in successfully",
    data: {
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
      accountStatus: user.accountStatus,
      accessToken,
      refreshToken,
    },
  });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new UNAUTHORIZED(
      "If that email is registered, a password recovery OTP has been sent.",
    );
  }

  const existingOtp = await OTP.findOne({ createdBy: user._id });
  if (existingOtp) {
    if (existingOtp.otpType === "password_recovery") {
      const fiveMin = 5 * 60 * 1000;
      const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

      if (otpAge < fiveMin) {
        return sendSuccess({
          res,
          message: "Email is already sent to the email",
        });
      }
      await OTP.deleteOne({ _id: existingOtp._id });
    }
    await OTP.deleteOne({ _id: existingOtp._id });
  }

  const otp = crypto.randomInt(100000, 1000000);
  await OTP.create({
    otp,
    createdBy: user._id,
    otpType: "password_recovery",
  });

  try {
    await sendEmail({
      to: user.email,
      subject: "Password recovery OTP",
      text: `Your Otp is ${otp}`,
    });
  } catch (error) {
    console.log(error.message);
  }

  return sendSuccess({
    res,
    message: "Password recovery Email is sent to the email",
  });
};

export const verifyForgotPasswordOtp = async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new UNAUTHORIZED("This email is not registered");
  }

  const existingOtp = await OTP.findOne({ createdBy: user._id });

  if (!existingOtp) {
    throw new NOT_FOUND("Invalid OTP");
  }

  if (existingOtp.otpType !== "password_recovery") {
    throw new BAD_REQUEST("No otp for password recovery.");
  }

  if (existingOtp.maxAttempts >= 3) {
    throw new BAD_REQUEST("max otp varification limit reached!");
  }

  const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
  const fiveMin = 5 * 60 * 1000;

  if (otpAge > fiveMin) {
    await OTP.deleteOne({ _id: existingOtp._id });
    throw new UNAUTHORIZED("Otp has expired");
  }

  if (existingOtp.otp.toString() !== otp.toString()) {
    existingOtp.maxAttempts += 1;
    await existingOtp.save();
    throw new BAD_REQUEST("Invalid OTP");
  }

  await OTP.deleteOne({ _id: existingOtp._id });

  return sendSuccess({
    res,
    message: "Password recovery otp verified successfully",
  });
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword, confirmNewPassword } = req.body;

  if (newPassword !== confirmNewPassword) {
    throw new BAD_REQUEST("New password and confirm new password must match.");
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new BAD_REQUEST("Email is not registered");
  }

  const existingOtp = await OTP.findOne({ createdBy: user._id });
  if (!existingOtp) {
    throw new NOT_FOUND("No otp found");
  }

  if (existingOtp.otpType !== "password_recovery") {
    throw new BAD_REQUEST("No otp for password recovery.");
  }

  if (existingOtp.maxAttempts >= 3) {
    throw new BAD_REQUEST("max otp varification limit reached!");
  }

  const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();
  const fiveMin = 5 * 60 * 1000;

  if (otpAge > fiveMin) {
    await OTP.deleteOne({ _id: existingOtp._id });
    throw new UNAUTHORIZED("Otp has expired");
  }

  if (existingOtp.otp.toString() !== otp.toString()) {
    existingOtp.maxAttempts += 1;
    await existingOtp.save();
    throw new BAD_REQUEST("Invalid OTP");
  }

  await existingOtp.deleteOne({ _id: existingOtp._id });

  const isSamePass = await user.comparePassword(newPassword);
  if (isSamePass) {
    throw new BAD_REQUEST(
      "New password should be different from your current password.",
    );
  }

  user.password = newPassword;
  user.refreshToken = null;
  await user.save();

  try {
    await sendEmail({
      to: user.email,
      subject: "Password changed",
      text: "Your account password has been changed successfully.",
    });
  } catch (error) {
    console.log(error.message);
  }

  return sendSuccess({
    res,
    message: "Password changed successfully",
  });
};

export const resendOtp = async (req, res) => {
  const { email, otpType } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new UNAUTHORIZED("Email is not registered");
  }

  const existingOtp = await OTP.findOne({ createdBy: user._id });
  if (existingOtp) {
    const oneMin = 1 * 60 * 1000;
    const otpAge = Date.now() - new Date(existingOtp.createdAt).getTime();

    if (otpAge < oneMin) {
      return sendSuccess({
        res,
        message: "Otp is already sent to email",
      });
    }
    await OTP.deleteOne({ _id: existingOtp._id });
  }

  const newOtp = crypto.randomInt(100000, 1000000);
  await OTP.create({
    otp: newOtp,
    createdBy: user._id,
    otpType,
  });

  const isRecovery = otpType === "password_recovery";
  const emailSubject = isRecovery
    ? "Password Recovery OTP"
    : "Email Verification OTP";
  const emailText = isRecovery
    ? `Your OTP for password reset is ${newOtp}. It is valid for 5 minutes.`
    : `Your OTP for email verification is ${newOtp}. It is valid for 5 minutes.`;

  try {
    await sendEmail({
      to: user.email,
      subject: emailSubject,
      text: emailText,
    });
  } catch (error) {
    console.log(error.message);
  }

  return sendSuccess({
    res,
    message: "Otp is sent to the email",
  });
};

export const logout = async (req, res) => {
  const { userId } = req.user;

  const user = await User.findByIdAndUpdate(userId, { refreshToken: null });

  if (!user) {
    throw new NOT_FOUND("User not found");
  }

  sendSuccess({
    res,
    message: "User logout successfully",
  });
};

//this endpoint will be hit by frontend when access token expired on 403 response
export const refreshAccessToken = async (req, res, next) => {
  try {
    let refreshToken = null;

    if (req.signedCookies && req.signedCookies.refreshToken) {
      refreshToken = req.signedCookies.refreshToken;
    } else if (req.headers["x-refresh-token"]) {
      refreshToken = req.headers["x-refresh-token"];
    }

    if (!refreshToken) {
      throw new UNAUTHINTICATED("Refresh token missing");
    }

    let payload;
    try {
      payload = verifyJwt(refreshToken);
    } catch (error) {
      throw new UNAUTHINTICATED("Refresh token missing");
    }

    const user = await User.findOne({
      _id: payload.userId,
      refreshToken: refreshToken,
    });

    if (!user) {
      throw new UNAUTHINTICATED("Invalid refresh token or session expired");
    }

    const newPayload = {
      userId: user._id,
      name: user.name,
      role: user.role,
    };

    const newAccessToken = user.createJwt(newPayload, "accessToken");

    let token;
    if (user.role === "admin") {
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        signed: true,
        maxAge: 10 * 60 * 1000,
        sameSite: "lax",
      };

      res.cookie("accessToken", newAccessToken, cookieOptions);
    } else if (user.role === "student") {
      token = newAccessToken;
    }

    sendSuccess({
      res,
      message: "Token successfully rotated",
      data: {
        accessToken: token ? token : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

//admin auth...
export const createAdmin = async (req, res) => {
  const { name, password, email } = req.body;

  const isAdminExist = await User.findOne({
    email,
    role: "admin",
  });
  if (isAdminExist) {
    throw new BAD_REQUEST("Admin already exist");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "admin",
    accountStatus: "active",
  });

  sendSuccess({
    res,
    message: "Admin created successfully",
  });
};

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  const admin = await User.findOne({ email, role: "admin" });
  if (!admin) {
    throw new BAD_REQUEST("Invalid email or password");
  }

  const isValidPass = await admin.comparePassword(password);
  if (!isValidPass) {
    throw new BAD_REQUEST("Invalid email or password");
  }

  if (admin.accountStatus !== "active") {
    throw new BAD_REQUEST(
      "Your administrative account is inactive. Please contact system support.",
    );
  }

  const payload = {
    userId: admin._id,
    email: admin.email,
    role: admin.role,
  };

  const accessToken = admin.createJwt(payload, "accessToken");
  const refreshToken = admin.createJwt(payload, "refreshToken");

  admin.refreshToken = refreshToken;
  await admin.save();

  const cookiesOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 5 * 24 * 60 * 60 * 1000,
    signed: true,
    sameSite: "lax",
  };

  res.cookie("accessToken", accessToken, {
    ...cookiesOptions,
    maxAge: 10 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, cookiesOptions);

  sendSuccess({
    res,
    message: "Admin Logged In successfully",
    data: {
      name: admin.name,
      email: admin.email,
      role: admin.role,
      accountStatus: admin.accountStatus,
    },
  });
};

export const adminLogout = async (req, res) => {
  const { userId } = req.user;

  const user = await User.findByIdAndUpdate(userId, {
    $set: { refreshToken: null },
  });

  if (!user) {
    throw new NOT_FOUND("Admin account not found");
  }

  const clearOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    signed: true,
    sameSite: "lax",
  };

  res.clearCookie("accessToken", clearOptions);
  res.clearCookie("refreshToken", clearOptions);

  sendSuccess({
    res,
    message: "Admin logged out successfully",
  });
};
