import { Router } from "express";
import { protect } from "../middlewares/authentication.middleware.js";
import { completeLab, getMe, getMyCompletedLabs, updateProfile, uploadProfilePicture } from "../controllers/user.controllers.js";
import upload from "../services/upload.service.js";
import { authorize } from "../middlewares/authorization.middleware.js";
import { updateProfileValidators } from "../validators/user.validators.js";
import { validationMiddleware } from "../middlewares/validation.middleware.js";

const userRouter = Router();

userRouter.use(protect);
userRouter.use(authorize("user"));

// user profiles
userRouter.get('/profile', getMe);
userRouter.post('/upload-profile-picture', upload.single("profilePic"), uploadProfilePicture);
userRouter.patch('/update-profile', updateProfileValidators(), validationMiddleware, updateProfile);

// labs routes
userRouter.post("/labs/:labId/complete", completeLab);
userRouter.get("/labs/completions", getMyCompletedLabs);

export default userRouter;
