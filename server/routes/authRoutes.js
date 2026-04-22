const express = require("express");
const { registerUser, authUser, logoutUser } = require("../controllers/authController");
const { upload } = require("../config/cloudinary");

const router = express.Router();

router.post("/register", upload.single("avatar"), registerUser);
router.post("/login", authUser);
router.post("/logout", logoutUser);

module.exports = router;
