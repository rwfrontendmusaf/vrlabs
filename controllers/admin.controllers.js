import { NOT_FOUND } from "../error/error.js";
import { LabCompleted } from "../models/labCompleted.model.js";
import { User } from "../models/user.model.js";
import { sendSuccess } from "../utils/responses.utils.js";

export const getAllStudents = async (req, res) => {

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = limit * (page - 1)

    const students = await User.find({}).skip(skip).limit(limit);
    const totalStudents = await User.countDocuments({}) 
    if (!students || totalStudents === 0) {
        throw new NOT_FOUND("No User Found")
    }

    sendSuccess({
        res, 
        message: "All Users Fetched successfully",
        data: {
            students,
            pagination: {
                totalStudents,
                totalPages: Math.ceil(totalStudents / limit),
                currentPage: page,
                limit
            }
        }
    })
}

export const getStudentById = async (req, res) => {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student) {
        throw new NOT_FOUND("Student not found")
    }

    sendSuccess({
        res,
        message: "Student fetched successfully",
        data: student
    })
}

export const getCompletedLabsByStudent = async (req, res) => {
    const { studentId } = req.params;

    const labs = await LabCompleted.find({ completedBy: studentId }).populate("lab");
    if (!labs || labs.length === 0) {
        throw new NOT_FOUND("No completed labs found for this student")
    }

    sendSuccess({
        res,
        message: "Completed labs fetched successfully",
        data: labs
    })
}

export const toggleStudentStatus = async (req, res) => {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student) {
        throw new NOT_FOUND("Student not found")
    }

    student.accountStatus = student.accountStatus === "active" ? "inactive" : "active";
    await student.save();

    sendSuccess({
        res,
        message: `Student account status toggled to ${student.accountStatus}`,
        data: student
    })
}

export const deleteStudentAccount = async (req, res) => {
    const { studentId } = req.params;

    const student = await User.findByIdAndDelete(studentId);
    if (!student) {
        throw new NOT_FOUND("Student not found")
    }

    sendSuccess({
        res,
        message: "Student account deleted successfully",
        data: student
    })
}