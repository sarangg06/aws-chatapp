const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { allMessages, sendMessage, updateMessageStatus } = require("../controllers/messageController");
const { upload } = require("../config/cloudinary");

const router = express.Router();

router.route("/:chatId").get(protect, allMessages);
router.route("/").post(protect, upload.single("file"), sendMessage);
router.route("/:id/status").put(protect, updateMessageStatus);

module.exports = router;
