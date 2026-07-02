import { StatusCodes } from "http-status-codes";

function sendSuccess({res,message,data=null}) {
    res.status(StatusCodes.OK).json({
        success:true,
        message,
        data
    })
}
function sendFailure({res,message,data=null,statusCode}) {
    res.status(statusCode).json({
        success:false,
        message,
        data
    })
}

export {sendSuccess,sendFailure}