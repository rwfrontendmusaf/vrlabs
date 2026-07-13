import mongoose from "mongoose";
import { BAD_REQUEST, NOT_FOUND } from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { User } from "../models/user.model.js";
import { sendSuccess } from "../utils/responses.utils.js";
import { OTP } from "../models/otp.model.js";
import { deleteFromCloudinary } from "../services/cloudinary.service.js";

export const getAllStudents = async (req, res) => {
  const page = Math.max(1, Number(req.query.page)) || 1;
  const limit = Math.max(1, Number(req.query.limit)) || 10;
  const skip = limit * (page - 1);

  const [students, totalStudents] = await Promise.all([
    User.find({ role: "student" })
      .select("-password -refreshToken")
      .skip(skip)
      .limit(limit),
    User.countDocuments({ role: "student" }),
  ]);

  sendSuccess({
    res,
    message: "All Users Fetched successfully",
    data: {
      students,
      pagination: {
        totalStudents,
        totalPages: Math.ceil(totalStudents / limit),
        currentPage: page,
        limit,
      },
    },
  });
};

export const getStudentById = async (req, res) => {
  const { studentId } = req.params;

  const student = await User.findById(studentId).select(
    "-password -refreshToken",
  );
  if (!student) {
    throw new NOT_FOUND("Student not found");
  }

  sendSuccess({
    res,
    message: "Student fetched successfully",
    data: student,
  });
};

export const getCompletedLabsByStudent = async (req, res) => {
  const { studentId } = req.params;

  const studentExists = await User.find({ _id: studentId, role: "student" });
  if (!studentExists) {
    throw new NOT_FOUND("Student not found");
  }

  const labs = await LabCompleted.find({ completedBy: studentId }).populate(
    "lab",
  );

  sendSuccess({
    res,
    message: "Completed labs fetched successfully",
    data: labs,
  });
};

export const toggleStudentStatus = async (req, res) => {
  const { studentId } = req.params;

  const student = await User.findById(studentId);
  if (!student) {
    throw new NOT_FOUND("Student not found");
  }

  const targetStatus =
    student.accountStatus === "active" ? "inactive" : "active";

  student.accountStatus = targetStatus;

  if (targetStatus === "inactive") {
    student.refreshToken = null;
  }

  await student.save();

  sendSuccess({
    res,
    message: `Student account status toggled to ${student.accountStatus}`,
  });
};

export const deleteStudentAccount = async (req, res) => {
  const { studentId } = req.params;

  const student = await User.findById(studentId);
  if (!student) {
    throw new NOT_FOUND("Student profile not found.");
  }

  if (student.role !== "student") {
    throw new BAD_REQUEST(
      "Access Denied. Cannot delete administrative personnel via this endpoint.",
    );
  }

  if (student.profilePicture && student.profilePicture.profilePicPublicId) {
    await deleteFromCloudinary(lab.image.labImagePublicId);
  }

  await LabCompleted.deleteMany({ completedBy: studentId });
  await OTP.deleteMany({ createdBy: studentId });

  await User.findByIdAndDelete(studentId);

  sendSuccess({
    res,
    message: "Student account deleted successfully",
  });
};
