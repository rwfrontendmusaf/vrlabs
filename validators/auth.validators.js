import { body } from "express-validator";

const signupValidator = () => [
  body("name").notEmpty().withMessage("name is required"),

  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 6 })
    .withMessage("password must be at least 6 characters"),
];

const verifyEmailOtpValidator = () => [
  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email")
    .normalizeEmail(),

  body("otp")
    .notEmpty()
    .withMessage("OTP is required")
    .isInt({
      min: 100000,
      max: 999999,
    })
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits")
    .isNumeric()
    .withMessage("OTP must be numeric"),
];

const loginValidator = () => [
  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 6 })
    .withMessage("password must be at least 6 characters"),
];

const forgotPasswordValidator = () => [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("email is not valid")
    .normalizeEmail(),
];

const resetPasswordValidator = () => [
  body("email").notEmpty().isEmail().normalizeEmail(),

  body("otp")
    .notEmpty()
    .withMessage("OTP is required")
    .isInt({
      min: 100000,
      max: 999999,
    })
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits")
    .isNumeric()
    .withMessage("OTP must be numeric"),

  body("newPassword").notEmpty().isLength({ min: 6 }),

  body("confirmNewPassword").notEmpty().isLength({ min: 6 }),
];

const resendOtpValidator = () => [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),

  body("otpType")
    .notEmpty()
    .withMessage("Type is required")
    .isIn(["email_verification", "password_recovery"])
    .withMessage("Type must be email_verification or password_recovery"),
];

const verifyForgotPasswordOtpValidator = () => [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),

  body("otp")
    .notEmpty()
    .withMessage("OTP is required")
    .isInt({
      min: 100000,
      max: 999999,
    })
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits")
    .isNumeric()
    .withMessage("OTP must be numeric"),
];

const createAdminValidators = () => [
  body("name").notEmpty().withMessage("name is required"),

  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 6 })
    .withMessage("password must be at least 6 characters"),
];

const adminLoginValidators = () => [
  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("invalid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 6 })
    .withMessage("password must be at least 6 characters"),
];

export {
  signupValidator,
  loginValidator,
  forgotPasswordValidator,
  verifyEmailOtpValidator,
  resetPasswordValidator,
  resendOtpValidator,
  verifyForgotPasswordOtpValidator,
  createAdminValidators,
  adminLoginValidators,
};
