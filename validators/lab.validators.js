import { body } from "express-validator"

export const createLabValidators = () => [
    body("title")
        .notEmpty()
        .withMessage("title is required"),
    body("description")
        .notEmpty()
        .withMessage("description is required"),
    body("id")
        .notEmpty()
        .withMessage("id is required"),
    body("grade")
        .notEmpty()
        .withMessage("grade is required")
        .isIn(["A", "B", "C"])
        .withMessage("grade must be A, B, or C"),
]

export const updateLabValidators = () => [
    body("title")
        .notEmpty()
        .withMessage("title is required"),
    body("description")
        .notEmpty()
        .withMessage("description is required"),
    body("id")
        .notEmpty()
        .withMessage("id is required"),
    body("grade")
        .notEmpty()
        .withMessage("grade is required")
        .isIn(["A", "B", "C"])
        .withMessage("grade must be A, B, or C"),
]