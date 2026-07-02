import { Router } from "express";
import { protect } from "../middlewares/authentication.middleware.js";
import { authorize } from "../middlewares/authorization.middleware.js";
import { createLab, deleteLab, getAllLabs, GetAllStudentsOfLab, getLabById, updateLab, uploadLabImage } from "../controllers/lab.controllers.js";
import { validationMiddleware } from "../middlewares/validation.middleware.js";
import { createLabValidators, updateLabValidators } from "../validators/lab.validators.js";
import upload from "../services/upload.service.js";

const labRouter = Router();

labRouter.use(protect)

labRouter.post("/", authorize("admin"), createLabValidators(), validationMiddleware, createLab);
labRouter.get("/", getAllLabs);
labRouter.get("/:labId", getLabById);
labRouter.post("/:labId/upload-image", authorize("admin"), upload.single("labImage"), uploadLabImage);
labRouter.patch("/:labId", authorize("admin"), updateLabValidators(), validationMiddleware, updateLab);
labRouter.delete("/:labId", authorize("admin"), deleteLab);
labRouter.get("/:labId/completed/student", authorize("admin"), GetAllStudentsOfLab);


export default labRouter;
