import { Router } from 'express';
import { adminLogin, adminLogout, createSuperAdmin, forgotPassword, login, logout, refreshAccessToken, resendOtp, resetPassword, signup, verifyEmailOtp, verifyForgotPasswordOtp } from '../controllers/auth.controllers.js';
import { validationMiddleware } from '../middlewares/validation.middleware.js';
import { adminLoginValidators, createSuperAdminValidators, forgotPasswordValidator, loginValidator, resendOtpValidator, resetPasswordValidator, signupValidator, verifyEmailOtpValidator, verifyForgotPasswordOtpValidator } from '../validators/auth.validators.js';
import { protect } from '../middlewares/authentication.middleware.js';
import { authorize } from '../middlewares/authorization.middleware.js';

const authRouter = Router();

authRouter.post('/register', signupValidator(), validationMiddleware, signup);
authRouter.post('/login', loginValidator(), validationMiddleware, login);
authRouter.post('/verify-otp', verifyEmailOtpValidator(), validationMiddleware, verifyEmailOtp)
authRouter.post("/forgot-password", forgotPasswordValidator(), validationMiddleware, forgotPassword);
authRouter.post("/verify-forgot-password-otp", verifyForgotPasswordOtpValidator(), validationMiddleware, verifyForgotPasswordOtp);
authRouter.post("/reset-password", resetPasswordValidator(), validationMiddleware, resetPassword);
authRouter.post("/resend-otp", resendOtpValidator(), validationMiddleware, resendOtp);
authRouter.post("/logout", protect, logout);


// refresh access token route
authRouter.post("/refresh-access-token", refreshAccessToken);


// admin auth routes
authRouter.post('/create-super-admin', createSuperAdminValidators(), validationMiddleware, createSuperAdmin);
authRouter.post('/admin-login', adminLoginValidators(), validationMiddleware, adminLogin);
authRouter.post('/admin-logout', protect, authorize("admin"), adminLogout);


export default authRouter;