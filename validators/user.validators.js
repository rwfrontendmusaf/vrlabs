import { body } from "express-validator";

export const updateProfileValidators = () => [
    body("name")
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage("name must be between 2 and 100 characters"),
    
    body("email")
        .optional()
        .isEmail()
        .withMessage("invalid email")
]