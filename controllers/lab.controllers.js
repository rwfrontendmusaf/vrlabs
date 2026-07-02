import { CustomError, INTERNAL_SERVER_ERROR, NOT_FOUND } from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { Lab } from "../models/labs.model.js";
import uploadToCloudinaryAndCleanup from "../services/cloudinary.service.js";
import { sendSuccess } from "../utils/responses.utils.js";

export const createLab = async (req, res) => {
    const { title, description, id, grade } = req.body;

    const lab = await Lab.create({
        title,
        description,
        id,
        grade
    });

    sendSuccess({
        res,
        message: "Lab Created successfully",
        data: {
            lab
        }
    });
}

export const getAllLabs = async (req, res) => {

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const skip = (page - 1) * limit

    const allLabs = await Lab.find({}).skip(skip).limit(limit);
    const totalLabs = await Lab.countDocuments({})

    if (!allLabs || totalLabs === 0) {
        throw new NOT_FOUND("No lab Found")
    }

    sendSuccess({
        res,
        message: "All Users Fetched",
        data: {
            allLabs,
            pagination: {
                totalItems: totalLabs,
                totalPages: Math.ceil(page / limit),
                currentPage: page,
                limit
            }
        }
    })
}

export const getLabById = async (req, res) => {
    const { labId } = req.params;

    const lab = await Lab.findById(labId);
    if (!lab) {
        throw new NOT_FOUND("No lab found")
    }

    sendSuccess({
        res,
        message: "lab fetched successfully",
        data: {
            lab
        }
    })
}

export const uploadLabImage = async (req, res) => {
    const { labId } = req.params;

    const lab = await Lab.findById(labId);
    if (!lab) {
        throw new NOT_FOUND("No lab found")
    }

    try {
        if (!req.file) {
            throw new CustomError("Please select an image")
        }

        const cloudinaryData = await uploadToCloudinaryAndCleanup(req.file.path);

        const updatedLab = await lab.updateOne(
            {
                image: {
                    labImageUrl: cloudinaryData.url,
                    labImagePublicId: cloudinaryData.publicId
                }
            },
            { returnDoucment: "after" }
        )

        sendSuccess({
            res,
            message: "lab Image uploaded successfully",
        })
    } catch (error) {
        throw new CustomError(error.message)
    }
}

export const updateLab = async (req, res) => {
    const { labId } = req.params;
    const { title, description, id, grade } = req.body;

    const updatedLab = await Lab.findByIdAndUpdate(
        labId,
        {
            title,
            description,
            id,
            grade
        },
        { returnDocument: "after" }
    )

    if (!updatedLab) {
        throw new NOT_FOUND("No lab found")
    }

    sendSuccess({
        res,
        message: "lab updated successfully",
        data: {
            updatedLab
        }
    })
}

export const deleteLab = async (req, res) => {
    const { labId } = req.params;

    const deleteLab = await Lab.findByIdAndDelete(labId);
    if (!deleteLab) {
        throw new NOT_FOUND("Lab not found")
    }

    console.log(deleteLab)

    sendSuccess({
        res,
        message: "lab deleted successfully"
    })
}

export const GetAllStudentsOfLab = async (req, res) => {
    const { labId } = req.params;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const labStudents = await LabCompleted.find({
        lab: labId
    }).populate({
        path: "completedBy",
        select: "-refreshToken -password"
    }).skip(skip).limit(limit);

    const totalStudents = labStudents.length;
    console.log(totalStudents)

    if (!labStudents || labStudents.length === 0) {
        throw new NOT_FOUND("No Student Completed this lab OR lab does not exist OR bad query Params")
    }

    sendSuccess({
        res,
        message: "All Students fetched successfully who completed the lab",
        data: {
            labStudents,
            pagination: {
                totalStudents,
                totalPages: Math.ceil(totalStudents/limit), 
                currentPage: page,
                limit,
            }
        }
    })
}
