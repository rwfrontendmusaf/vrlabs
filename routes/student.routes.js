import { Router } from "express";
import { protect } from "../middlewares/authentication.middleware.js";
import {
  getMe,
  updateProfile,
  uploadProfilePicture,
} from "../controllers/student.controllers.js";
import upload from "../services/upload.service.js";
import { authorize } from "../middlewares/authorization.middleware.js";
import { updateProfileValidators } from "../validators/user.validators.js";
import { validationMiddleware } from "../middlewares/validation.middleware.js";

const userRouter = Router();

userRouter.use(protect);
userRouter.use(authorize("student"));

// user profiles
userRouter.get("/profile", getMe);
userRouter.post(
  "/upload-profile-picture",
  upload.single("profilePic"),
  uploadProfilePicture,
);
userRouter.patch(
  "/update-profile",
  updateProfileValidators(),
  validationMiddleware,
  updateProfile,
);

export default userRouter;
