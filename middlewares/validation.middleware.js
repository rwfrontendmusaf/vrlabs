import { validationResult } from "express-validator"
import { BAD_REQUEST } from "../error/error.js"

export const validationMiddleware = (req, res, next) =>  {
    const errors = validationResult(req)

    if (errors.isEmpty()) return next()
    const allErrors = errors.errors.map(({ msg }) => msg).join(',')

    throw new BAD_REQUEST(allErrors)
}