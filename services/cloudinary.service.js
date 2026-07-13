import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import { INTERNAL_SERVER_ERROR } from "../error/error.js";

export const uploadToCloudinaryAndCleanup = async (localFilePath) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  if (!localFilePath) return null;

  try {
    console.log("Uploading file to Cloudinary:", localFilePath);
    const res = await cloudinary.uploader.upload(localFilePath, {
      folder: "lab_images",
    });

    await fs.unlink(localFilePath);

    return {
      url: res.secure_url,
      publicId: res.public_id,
    };
  } catch (error) {
    console.error("Cloudinary upload failure:", error);
    try {
      await fs.unlink(localFilePath);
    } catch (unlinkErr) {
      console.error(
        "Failed to delete local file during error handling:",
        unlinkErr,
      );
    }

    throw new INTERNAL_SERVER_ERROR(
      error.message || "Failed to upload image asset",
    );
  }
};

export const deleteFromCloudinary = async (publicId) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  if (!publicId) return null;

  try {
    console.log("Purging asset from Cloudinary:", publicId);

    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error(`Cloudinary responded with status: ${result.result}`);
    }

    return result;
  } catch (error) {
    console.error("Cloudinary asset deletion failure:", error);
    throw new INTERNAL_SERVER_ERROR(
      "Failed to purge historical media asset from host cloud storage.",
    );
  }
};
