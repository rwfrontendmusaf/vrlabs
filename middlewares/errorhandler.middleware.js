import { StatusCodes } from "http-status-codes";
import CustomError from "../error/custom.error.js";
import { sendFailure } from "../utils/responses.utils.js";

function customErrorHandlerMiddleware(err, req, res, next) {
  if (err instanceof CustomError) {
    return sendFailure({
      res,
      message: err.message,
      data: null,
      statusCode: err.status,
    });
  }

  if (err.cause?.errorResponse?.code === 11000) {
    return sendFailure({
      res,
      message: `${err.message}`,
      data: null,
      statusCode: StatusCodes.BAD_REQUEST,
    });
  }

  if (err.name === "JsonWebTokenError") {
    return sendFailure({
      res,
      message: (err.message = "jwt must be provided"
        ? "Access denied. Token must be provided"
        : "Invalid token. Authentication failed."),
      data: null,
      statusCode: StatusCodes.UNAUTHORIZED,
    });
  }

  if (err.name === "TokenExpiredError") {
    return sendFailure({
      res,
      message: "Your session has expired. Please log in again.",
      data: null,
      statusCode: StatusCodes.UNAUTHORIZED,
    });
  }

  if (err.errorResponse?.code === 11000) {
    return sendFailure({
      res,
      message: `${err.message}`,
      data: null,
      statusCode: StatusCodes.BAD_REQUEST,
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendFailure({
      res,
      message: messages.join(", "),
      data: null,
      statusCode: StatusCodes.BAD_REQUEST,
    });
  }

  if (err.name === "CastError") {
    return sendFailure({
      res,
      message: `Invalid ${err.path}: ${err.value}`,
      data: err,
      statusCode: StatusCodes.BAD_REQUEST,
    });
  }

  console.error("UNEXPECTED ERROR:", err);

  return sendFailure({
    res,
    message: "Something went wrong",
    data: process.env.NODE_ENV === "development" ? err.message : null,
    statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
  });
}

export default customErrorHandlerMiddleware;
