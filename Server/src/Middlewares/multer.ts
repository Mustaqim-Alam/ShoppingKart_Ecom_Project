import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { v4 as uuid } from "uuid";
import ErrorHandler from "../Utils/utilityClass.js";

const MAX_PHOTOS = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB, same as the admin form
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, "uploads");
  },
  // A random name with an extension from the checked type: the original name is
  // never used, so uploads can't overwrite each other or escape the folder
  filename(req, file, callback) {
    callback(null, `${uuid()}.${TYPES[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE, files: MAX_PHOTOS },
  fileFilter(req, file, callback) {
    if (TYPES[file.mimetype]) callback(null, true);
    else callback(new ErrorHandler("Photos must be JPG, PNG, WebP, AVIF or GIF images", 400));
  },
}).array("photo", MAX_PHOTOS);

/** Up to 5 product photos in the "photo" field; turns multer's errors into 400s. */
export const singleUpload = (req: Request, res: Response, next: NextFunction) =>
  upload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Each photo can be at most 5 MB"
          : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE"
            ? `You can upload up to ${MAX_PHOTOS} photos`
            : err.message;
      return next(new ErrorHandler(message, 400));
    }
    next(err);
  });
