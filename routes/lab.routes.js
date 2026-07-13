import { Router } from "express";
import { protect } from "../middlewares/authentication.middleware.js";
import { authorize } from "../middlewares/authorization.middleware.js";
import {
  completeLab,
  createLab,
  deleteLab,
  getAllLabs,
  getAllStudentsOfLab,
  getLabById,
  getMyCompletedLabs,
  updateLab,
  uploadLabImage,
} from "../controllers/lab.controllers.js";
import { validationMiddleware } from "../middlewares/validation.middleware.js";
import {
  createLabValidators,
  updateLabValidators,
} from "../validators/lab.validators.js";
import upload from "../services/upload.service.js";

const labRouter = Router();

labRouter.use(protect);

labRouter.get("/completions/student", authorize("student"), getMyCompletedLabs);

labRouter.get("/", getAllLabs);
labRouter.post(
  "/",
  authorize("admin"),
  createLabValidators(),
  validationMiddleware,
  createLab,
);

labRouter.get("/:labId", getLabById);
labRouter.patch(
  "/:labId",
  authorize("admin"),
  updateLabValidators(),
  validationMiddleware,
  updateLab,
);
labRouter.delete("/:labId", authorize("admin"), deleteLab);

labRouter.patch(
  "/:labId/upload-image",
  authorize("admin"),
  upload.single("labImage"),
  uploadLabImage,
);

labRouter.get(
  "/:labId/completed/student",
  authorize("admin"),
  getAllStudentsOfLab,
);
labRouter.post("/:labId/complete", authorize("student"), completeLab);

export default labRouter;
