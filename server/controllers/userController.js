const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const allUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  const users = await User.find(keyword).find({ _id: { $ne: req.user._id } }).select("-password");
  res.send(users);
});

const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      status: user.status,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.status = req.body.status || user.status;

    if (req.file) {
      user.avatar = req.file.path;
    }

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
      status: updatedUser.status,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

const blockUser = asyncHandler(async (req, res) => {
  const userIdToBlock = req.params.id;
  const user = await User.findById(req.user._id);

  if (!user.blockedUsers.includes(userIdToBlock)) {
    user.blockedUsers.push(userIdToBlock);
    await user.save();
  }

  res.json({ message: "User blocked successfully", blockedUsers: user.blockedUsers });
});

module.exports = { allUsers, getUserProfile, updateUserProfile, blockUser };
