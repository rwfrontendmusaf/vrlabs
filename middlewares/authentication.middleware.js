import { verifyJwt } from "../utils/verifyJwt.utils.js";
import { UNAUTHINTICATED, UNAUTHORIZED } from "../error/error.js";
import { User } from "../models/user.model.js";

export const protect = async (req, res, next) => {
    try {
        let accessToken = null;
        const authHeaders = req.headers.authorization

        if (req.signedCookies && req.signedCookies.accessToken) {
            accessToken = req.signedCookies.accessToken
        }

        else if (authHeaders && authHeaders.startsWith("Bearer ")) {
            accessToken = authHeaders.split(" ")[1]
        }
        
        if (!accessToken) {
            throw new UNAUTHINTICATED("access token is missing. hit the refresh-access-token endpoint")
        }

        const payload = verifyJwt(accessToken)
        req.user = payload;
        next();
        
    } catch (error) {
        throw new UNAUTHORIZED("Access token is invalid or expired")
    }
};