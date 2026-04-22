const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = "mern-chat/files";
    let resourceType = "raw";

    if (file.mimetype.startsWith("image/")) {
      folder = "mern-chat/images";
      resourceType = "image";
    } else if (file.mimetype.startsWith("video/") || file.mimetype.includes("audio/")) {
      folder = "mern-chat/videos";
      resourceType = "video";
    }

    // Completely sanitize filename to prevent Cloudinary errors
    const safeName = file.originalname.split('.')[0].replace(/[^a-zA-Z0-9]/g, "_");

    return {
      folder,
      resource_type: resourceType,
      public_id: `${Date.now()}_${safeName}`,
    };
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // Increased limit to 100MB for larger files
});

module.exports = { cloudinary, upload };
