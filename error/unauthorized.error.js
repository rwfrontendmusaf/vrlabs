import { StatusCodes } from "http-status-codes";
import CustomError from "./custom.error.js";

class UnAuthorized extends CustomError {
  constructor(message) {
    super(message);
    this.status = StatusCodes.FORBIDDEN;
  }
}

export default UnAuthorized;
