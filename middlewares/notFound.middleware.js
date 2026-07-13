import { StatusCodes } from "http-status-codes";
import { sendFailure } from "../utils/responses.utils.js";

function routeNotFound(req, res) {
  sendFailure({
    res,
    message: "Route Not Found",
    data: null,
    statusCode: StatusCodes.NOT_FOUND,
  });
}

export default routeNotFound;
