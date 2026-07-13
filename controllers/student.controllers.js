import {
  BAD_REQUEST,
  CustomError,
  NOT_FOUND,
  UNAUTHORIZED,
} from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { User } from "../models/user.model.js";
import { uploadToCloudinaryAndCleanup } from "../services/cloudinary.service.js";
import { sendSuccess } from "../utils/responses.utils.js";

export const getMe = async (req, res) => {
  const { userId } = req.user;

  const student = await User.findById(userId).select("-password -refreshToken");
  if (!student) {
    throw new NOT_FOUND("User not found");
  }

  if (student.accountStatus !== "active") {
    throw new UNAUTHORIZED(
      "Your account is currently restricted or inactive. Please contact support.",
    );
  }

  return sendSuccess({
    res,
    message: "User Profile Fetched successfully",
    data: student,
  });
};

export const uploadProfilePicture = async (req, res) => {
  if (!req.file) {
    throw new BAD_REQUEST("Please upload an image");
  }

  const userId = req.user.userId;

  const currentUser = await User.findById(userId).select("profilePicture");
  if (!currentUser) {
    throw new NOT_FOUND("User not found");
  }

  const cloudinaryData = await uploadToCloudinaryAndCleanup(req.file.path);

  const updatedUser = await User.findByIdAndUpdate(
    req.user.userId,
    {
      profilePicture: {
        profilePicUrl: cloudinaryData.url,
        profilePicPublicId: cloudinaryData.publicId,
      },
    },
    { returnDocument: "after" },
  ).select("-password -refreshToken");

  sendSuccess({
    res,
    message: "Profile picture uploaded successfully",
    data: updatedUser,
  });
};

export const updateProfile = async (req, res) => {
  const { userId } = req.user;
  const { name } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { name },
    { new: true, runValidators: true },
  ).select("-password -refreshToken");

  if (!updatedUser) {
    throw new NOT_FOUND("User not found");
  }

  return sendSuccess({
    res,
    message: "Profile updated successfully",
    data: updatedUser,
  });
};
