import { Router } from "express";
import { protect } from "../middlewares/authentication.middleware.js";
import {
  deleteStudentAccount,
  getAllStudents,
  getCompletedLabsByStudent,
  getStudentById,
  toggleStudentStatus,
} from "../controllers/admin.controllers.js";
import { authorize } from "../middlewares/authorization.middleware.js";

const adminRouter = Router();

adminRouter.use(protect);
adminRouter.use(authorize("admin"));

adminRouter.get("/students", getAllStudents);
adminRouter.get("/students/:studentId", getStudentById);
adminRouter.get("/students/:studentId/completions", getCompletedLabsByStudent);
adminRouter.patch("/students/:studentId/status", toggleStudentStatus);
adminRouter.delete("/students/:studentId", deleteStudentAccount);

export default adminRouter;
