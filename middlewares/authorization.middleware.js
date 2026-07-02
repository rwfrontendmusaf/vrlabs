import { UNAUTHORIZED } from "../error/error.js";

export const authorize = (...roles) => {
    return async (req, res, next) => {
        if (req.user && roles.includes(req.user.role)){
            return next();
        }
        throw new UNAUTHORIZED("You do not have permission to access this route")
    }
}