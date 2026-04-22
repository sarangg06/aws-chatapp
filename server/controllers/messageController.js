const asyncHandler = require("express-async-handler");
const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");

const allMessages = asyncHandler(async (req, res) => {
  const pageSize = 50;
  const page = Number(req.query.pageNumber) || 1;

  try {
    const count = await Message.countDocuments({ chat: req.params.chatId });
    const messages = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name avatar email")
      .populate("chat")
      .sort({ createdAt: -1 })
      .skip(pageSize * (page - 1))
      .limit(pageSize);

    // Reverse to send oldest first for normal display
    const reversedMessages = messages.reverse();

    res.json({
      messages: reversedMessages,
      page,
      pages: Math.ceil(count / pageSize),
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId, type } = req.body;

  if (!chatId) {
    return res.sendStatus(400);
  }

  var newMessage = {
    sender: req.user._id,
    content: content || "",
    chat: chatId,
    type: type || "text",
  };

  if (req.file) {
    newMessage.fileUrl = req.file.path;
    newMessage.fileName = req.file.originalname;
    newMessage.type = req.file.mimetype.split("/")[0] === "image" ? "image" : req.file.mimetype.split("/")[0] === "video" ? "video" : "file";
  }

  try {
    var message = await Message.create(newMessage);

    message = await message.populate("sender", "name avatar");
    message = await message.populate("chat");
    message = await User.populate(message, {
      path: "chat.users",
      select: "name avatar email",
    });

    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });

    res.json(message);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

const updateMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const message = await Message.findById(req.params.id);

  if (message) {
    message.status = status;
    
    if (status === "seen" && !message.readBy.includes(req.user._id)) {
      message.readBy.push(req.user._id);
    }
    
    await message.save();
    res.json(message);
  } else {
    res.status(404);
    throw new Error("Message not found");
  }
});

module.exports = { allMessages, sendMessage, updateMessageStatus };
