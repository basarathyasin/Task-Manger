import User from "../models/User.js";

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ name: 1 });
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};
