import fs from "fs/promises";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
export function isCloudinaryConfigured() {
    return Boolean(process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET &&
        process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name");
}
function configureCloudinary() {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });
}
export async function verifyCloudinaryConnection() {
    if (!isCloudinaryConfigured()) {
        return { configured: false, connected: false };
    }
    try {
        configureCloudinary();
        const res = await cloudinary.api.ping();
        return { configured: true, connected: res?.status === "ok" };
    }
    catch {
        return { configured: true, connected: false };
    }
}
export async function uploadMediaBuffer(buffer, filename, resourceType = "auto") {
    if (isCloudinaryConfigured()) {
        configureCloudinary();
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({
                folder: "anupama-foundation",
                resource_type: resourceType,
                public_id: `${Date.now()}-${filename.replace(/\.[^.]+$/, "")}`,
            }, (error, res) => {
                if (error || !res)
                    return reject(error || new Error("Cloudinary upload failed"));
                resolve(res);
            });
            stream.end(buffer);
        });
        return {
            url: result.secure_url,
            publicId: result.public_id,
            provider: "cloudinary",
        };
    }
    const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const uploadDir = path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, safeName), buffer);
    return { url: `/uploads/${safeName}`, provider: "local" };
}
