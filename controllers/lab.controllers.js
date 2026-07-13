import mongoose from "mongoose";
import {
  BAD_REQUEST,
  CustomError,
  INTERNAL_SERVER_ERROR,
  NOT_FOUND,
} from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { Lab } from "../models/labs.model.js";
import { User } from "../models/user.model.js";
import {
  deleteFromCloudinary,
  uploadToCloudinaryAndCleanup,
} from "../services/cloudinary.service.js";
import { sendSuccess } from "../utils/responses.utils.js";
import fs from "fs/promises";

export const createLab = async (req, res) => {
  const { title, description, customLabId, grade } = req.body;

  const existingLab = await Lab.findOne({ customLabId });
  if (existingLab) {
    throw new BAD_REQUEST(
      `A lab with the identifier '${customLabId}' already exists.`,
    );
  }

  const lab = await Lab.create({
    title,
    description,
    customLabId,
    grade,
  });

  sendSuccess({
    res,
    message: "Lab Created successfully",
    data: lab,
  });
};

export const getAllLabs = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 10);

  const skip = (page - 1) * limit;

  const [labs, totalLabs] = await Promise.all([
    Lab.find({}).skip(skip).limit(limit),
    Lab.countDocuments({}),
  ]);

  sendSuccess({
    res,
    message:
      labs.length > 0 ? "All Labs Fetched successfully" : "No labs found",
    data: {
      labs,
      pagination: {
        totalItems: totalLabs,
        totalPages: Math.ceil(totalLabs / limit),
        currentPage: page,
        limit,
      },
    },
  });
};

export const getLabById = async (req, res) => {
  const { labId } = req.params;

  const lab = await Lab.findById(labId);
  if (!lab) {
    throw new NOT_FOUND("request resource not found");
  }

  sendSuccess({
    res,
    message: "lab fetched successfully",
    data: lab,
  });
};

export const uploadLabImage = async (req, res) => {
  const { labId } = req.params;

  if (!req.file) {
    throw new BAD_REQUEST(
      "File verification failed. Please attach a valid image asset.",
    );
  }

  const lab = await Lab.findById(labId);
  if (!lab) {
    await fs.unlink(req.file.path).catch(console.error);
    throw new NOT_FOUND("No lab found matching the provided identifier");
  }

  try {
    const cloudinaryData = await uploadToCloudinaryAndCleanup(req.file.path);
    const oldPublicId = lab.image?.labImagePublicId;

    lab.image = {
      labImageUrl: cloudinaryData.url,
      labImagePublicId: cloudinaryData.publicId,
    };
    await lab.save();

    if (oldPublicId) {
      await deleteFromCloudinary(oldPublicId);
    }

    sendSuccess({
      res,
      message: "lab Image uploaded successfully",
      data: lab,
    });
  } catch (error) {
    console.error("Error uploading lab image:", error);
    throw new INTERNAL_SERVER_ERROR(
      error.message ||
        "Failed to finalize lab image asset upgrade configurations.",
    );
  }
};

export const updateLab = async (req, res) => {
  const { labId } = req.params;
  const { title, description, customLabId, grade } = req.body;

  if (customLabId) {
    const existingLab = await Lab.findOne({
      customLabId,
      _id: { $ne: labId },
    });

    if (existingLab) {
      throw new BAD_REQUEST(
        `A lab with the identifier '${customLabId}' already exists.`,
      );
    }
  }

  const updatedLab = await Lab.findByIdAndUpdate(
    labId,
    {
      title,
      description,
      customLabId,
      grade,
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!updatedLab) {
    throw new NOT_FOUND("No lab found matching your resource");
  }

  sendSuccess({
    res,
    message: "lab updated successfully",
    data: updatedLab,
  });
};

export const deleteLab = async (req, res) => {
  const { labId } = req.params;

  const lab = await Lab.findById(labId);
  if (!lab) {
    throw new NOT_FOUND("Lab not found");
  }

  if (lab.image && lab.image.labImagePublicId) {
    await deleteFromCloudinary(lab.image.labImagePublicId);
  }

  await LabCompleted.deleteMany({ lab: labId });

  await Lab.findByIdAndDelete(labId);

  sendSuccess({
    res,
    message: "lab deleted successfully",
  });
};

export const getAllStudentsOfLab = async (req, res) => {
  const { labId } = req.params;

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const labStudents = await LabCompleted.find({
    lab: labId,
  })
    .populate({
      path: "completedBy",
      select: "-refreshToken -password",
    })
    .skip(skip)
    .limit(limit);

  const totalStudentsCount = await LabCompleted.countDocuments({ lab: labId });

  sendSuccess({
    res,
    message: "All Students fetched successfully who completed the lab",
    data: {
      labStudents,
      pagination: {
        totalItems: totalStudentsCount,
        totalPages: Math.ceil(totalStudentsCount / limit),
        currentPage: page,
        limit,
      },
    },
  });
};

export const completeLab = async (req, res) => {
  const { labId } = req.params;
  const studentId = req.user.userId;

  const labExists = await Lab.exists({ _id: labId });
  if (!labExists) {
    throw new NOT_FOUND(
      "The lab resource you are trying to complete does not exist.",
    );
  }

  await LabCompleted.create({
    lab: labId,
    completedBy: studentId,
  });

  sendSuccess({
    res,
    message: "User completed the lab successfully",
  });
};

export const getMyCompletedLabs = async (req, res) => {
  const studentId = req.user.userId;

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const completedLabs = await LabCompleted.find({ completedBy: studentId })
    .populate("lab")
    .skip(skip)
    .limit(limit);

  const totalRecordsCount = await LabCompleted.countDocuments({
    completedBy: studentId,
  });

  return sendSuccess({
    res,
    message: "Completed labs retrieved successfully.",
    data: {
      completedLabs,
      pagination: {
        totalItems: totalRecordsCount,
        totalPages: Math.ceil(totalRecordsCount / limit),
        currentPage: page,
        limit,
      },
    },
  });
};
