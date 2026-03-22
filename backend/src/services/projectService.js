import Project from "../models/Project.js";

export const buildProjectQuery = (user) => {
  if (user.role === "admin") {
    return {};
  }

  if (user.role === "manager") {
    return { manager: user._id };
  }

  return { members: user._id };
};

export const getPopulatedProjectQuery = () =>
  Project.find()
    .populate("createdBy", "name email role")
    .populate("manager", "name email role")
    .populate("members", "name email role");
