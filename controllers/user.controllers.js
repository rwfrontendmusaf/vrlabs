import { BAD_REQUEST, CustomError, NOT_FOUND } from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { User } from "../models/user.model.js";
import uploadToCloudinaryAndCleanup from "../services/cloudinary.service.js";
import { sendSuccess } from "../utils/responses.utils.js";

export const getMe = async (req, res) => {
    const { userId } = req.user;

    const student = await User.findById(userId).select('-password -refreshToken');
    if (!student) {
        throw new NOT_FOUND("User not found")
    }

    return sendSuccess({
        res,
        message: "User Profile Fetched successfully",
        data: student
    })
}

export const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            throw new CustomError("Please upload an image");
        }

        const cloudinaryData = await uploadToCloudinaryAndCleanup(req.file.path);

        const updatedUser = await User.findByIdAndUpdate(
            req.user.userId,
            {
                profilePicture: {
                    profilePicUrl: cloudinaryData.url,
                    profilePicPublicId: cloudinaryData.publicId,
                }
            },
            { returnDocument: 'after' }
        ).select("-password -refreshToken");

        sendSuccess({
            res,
            message: "Profile picture uploaded successfully",
            data: updatedUser
        })
    } catch (error) {
        throw new CustomError("error while uploading file")
    }
};

export const updateProfile = async (req, res) => {
    const { userId } = req.user;
    const { name, email } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { name, email },
        { new: true, runValidators: true }
    ).select("-password -refreshToken");

    if (!updatedUser) {
        throw new NOT_FOUND("User not found");
    }

    return sendSuccess({
        res,
        message: "Profile updated successfully",
        data: updatedUser
    });
}

export const completeLab = async (req, res) => {
    const { labId } = req.params;
    const studentId = req.user.userId

    const student = await User.findById(studentId);
    if (!student) {
        throw new NOT_FOUND("Student does not exist")
    }

    const alreadyCompleted = await LabCompleted.findOne({
        lab: labId,
        completedBy: studentId
    })

    if (alreadyCompleted) {
        throw new BAD_REQUEST("This lab is already completed")
    }

    await LabCompleted.create({
        lab: labId,
        completedBy: studentId
    })

    sendSuccess({
        res,
        message: "User completed the lab successfully"
    })
}

export const getMyCompletedLabs = async (req, res) => {
    const studentId = req.user.userId;

    const myLabs = await LabCompleted.find({
        completedBy: studentId
    }).populate("lab");

    if (!myLabs || myLabs.length === 0) {
        throw new NOT_FOUND("No completed labs found for this user")
    }

    sendSuccess({
        res,
        message: "User completed labs fetched successfully",
        data: myLabs
    })
}