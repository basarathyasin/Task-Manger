import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { buildTaskQuery, ensureManagerProjectAccess } from "../services/taskService.js";

export const createTask = async (req, res, next) => {
  try {
    const { title, description, projectId } = req.body;

    if (!title || !description || !projectId) {
      return res.status(400).json({ message: "Title, description, and project are required" });
    }

    const project = await ensureManagerProjectAccess(projectId, req.user._id);
    if (!project) {
      return res.status(403).json({ message: "You can only create tasks in assigned projects" });
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      createdBy: req.user._id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate("project", "name description manager members")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email role",
        },
      });

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const query = buildTaskQuery(req.user);

    const tasks = await Task.find(query)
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

    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

export const assignTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { memberId } = req.body;

    const task = await Task.findById(id).populate("project");
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (String(task.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only assign tasks you created" });
    }

    const member = await User.findOne({ _id: memberId, role: "member" });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    const memberInProject = task.project.members.some(
      (projectMemberId) => String(projectMemberId) === String(memberId),
    );

    if (!memberInProject) {
      return res.status(400).json({ message: "Member is not part of this project" });
    }

    task.assignedTo = memberId;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("project", "name description manager members")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email role",
        },
      });

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ["todo", "in-progress", "done"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only update your assigned tasks" });
    }

    task.status = status;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("project", "name description manager members")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email role",
        },
      });

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};
