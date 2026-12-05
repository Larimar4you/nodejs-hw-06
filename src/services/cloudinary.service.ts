import { unlink } from "node:fs/promises";
import { cloudinary } from "../config/cloudinary.ts";

export const uploadImage = async (filePath: string): Promise<string> => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "announcements",
    });

    return result.secure_url;
  } finally {
    await unlink(filePath).catch(() => undefined);
  }
};
