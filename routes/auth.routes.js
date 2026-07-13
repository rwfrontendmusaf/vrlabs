import { Router } from "express";
import {
  adminLogin,
  adminLogout,
  createAdmin,
  forgotPassword,
  login,
  logout,
  refreshAccessToken,
  resendOtp,
  resetPassword,
  signup,
  verifyEmailOtp,
  verifyForgotPasswordOtp,
} from "../controllers/auth.controllers.js";
import { validationMiddleware } from "../middlewares/validation.middleware.js";
import {
  adminLoginValidators,
  createAdminValidators,
  forgotPasswordValidator,
  loginValidator,
  resendOtpValidator,
  resetPasswordValidator,
  signupValidator,
  verifyEmailOtpValidator,
  verifyForgotPasswordOtpValidator,
} from "../validators/auth.validators.js";
import { protect } from "../middlewares/authentication.middleware.js";
import { authorize } from "../middlewares/authorization.middleware.js";

const authRouter = Router();

authRouter.post("/register", signupValidator(), validationMiddleware, signup);
authRouter.post(
  "/verify-otp",
  verifyEmailOtpValidator(),
  validationMiddleware,
  verifyEmailOtp,
);
authRouter.post("/login", loginValidator(), validationMiddleware, login);
authRouter.post(
  "/forgot-password",
  forgotPasswordValidator(),
  validationMiddleware,
  forgotPassword,
);
authRouter.post(
  "/verify-forgot-password-otp",
  verifyForgotPasswordOtpValidator(),
  validationMiddleware,
  verifyForgotPasswordOtp,
);
authRouter.post(
  "/reset-password",
  resetPasswordValidator(),
  validationMiddleware,
  resetPassword,
);
authRouter.post(
  "/resend-otp",
  resendOtpValidator(),
  validationMiddleware,
  resendOtp,
);
authRouter.post("/logout", protect, logout);

// refresh access token route
authRouter.post("/refresh-access-token", refreshAccessToken);

// admin auth routes
authRouter.post(
  "/create-admin",
  createAdminValidators(),
  validationMiddleware,
  createAdmin,
); //just for testing purpose, remove this route in production.
authRouter.post(
  "/admin-login",
  adminLoginValidators(),
  validationMiddleware,
  adminLogin,
);
authRouter.post("/admin-logout", protect, authorize("admin"), adminLogout);

export default authRouter;
