const express = require("express");
const { allUsers, getUserProfile, updateUserProfile, blockUser } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { upload } = require("../config/cloudinary");

const router = express.Router();

router.route("/").get(protect, allUsers);
router.route("/profile")
  .get(protect, getUserProfile)
  .put(protect, upload.single("avatar"), updateUserProfile);
router.route("/block/:id").post(protect, blockUser);

module.exports = router;
