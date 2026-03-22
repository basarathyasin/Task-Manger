import Project from "../models/Project.js";
import Task from "../models/Task.js";

export const ensureManagerProjectAccess = async (projectId, managerId) => {
  const project = await Project.findOne({ _id: projectId, manager: managerId });
  return project;
};

export const buildTaskQuery = (user) => {
  if (user.role === "admin") {
    return {};
  }

  if (user.role === "manager") {
    return { createdBy: user._id };
  }

  return { assignedTo: user._id };
};

export const getPopulatedTasks = (query = {}) =>
  Task.find(query)
    .populate("project", "name description manager members")
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email role")
    .populate({
      path: "comments",
      populate: {
        path: "user",
        select: "name email role",
      },
    })
    .sort({ createdAt: -1 });
