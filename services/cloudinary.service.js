import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

const uploadToCloudinaryAndCleanup = async (localFilePath) => {

    if (!localFilePath) return null;

    try {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });

        console.log("Uploading file to Cloudinary:", localFilePath);
        const res = await cloudinary.uploader.upload(localFilePath,
            { folder: "lab_images" }
        )

        await fs.unlink(localFilePath)

        return {
            url: res.secure_url,
            publicId: res.public_id,
        };
    } catch (error) {
        try {
            await fs.unlink(localFilePath);
        } catch (unlinkErr) {
            console.log("Failed to delete local file:", unlinkErr);
        }
        throw error;
    }
}

export default uploadToCloudinaryAndCleanup;