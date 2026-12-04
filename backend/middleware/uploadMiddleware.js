import multer from "multer";
import path from "path";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const pdfFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const isPdfMime = file.mimetype === "application/pdf";
  const isPdfExt = ext === ".pdf";

  if (isPdfMime && isPdfExt) {
    cb(null, true);
  } else {
    const err = new Error("Only PDF files (.pdf) are allowed.");
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: pdfFileFilter,
});

const singleResumeUpload = upload.single("resume");

/**
 * Formats Multer and file validation errors into clean HTTP 400 JSON responses.
 */
function runMulterUpload(req, res, next) {
  singleResumeUpload(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File size exceeds the maximum allowed limit of 5 MB.",
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || "File upload error.",
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || "Invalid file upload.",
    });
  });
}

/**
 * Required PDF upload middleware for POST /api/resume/upload.
 */
export function handlePdfUpload(req, res, next) {
  runMulterUpload(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume file to upload (field name: 'resume').",
      });
    }
    return next();
  });
}

/**
 * Optional PDF upload middleware for POST /api/analyze.
 * Allows either JSON payload ({ resumeId } or { resumeText }) or multipart/form-data PDF upload.
 */
export function handleOptionalPdfUpload(req, res, next) {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    return runMulterUpload(req, res, next);
  }
  return next();
}

