import Project from "../models/Project.js";
import User from "../models/User.js";
import { buildProjectQuery } from "../services/projectService.js";

export const createProject = async (req, res, next) => {
  try {
    const { name, description, memberIds = [] } = req.body;

    if (!name || !description) {
      return res.status(400).json({ message: "Name and description are required" });
    }

    const project = await Project.create({
      name,
      description,
      members: memberIds,
      createdBy: req.user._id,
    });

    const populatedProject = await Project.findById(project._id)
      .populate("createdBy", "name email role")
      .populate("manager", "name email role")
      .populate("members", "name email role");

    res.status(201).json(populatedProject);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const query = buildProjectQuery(req.user);

    const projects = await Project.find(query)
      .populate("createdBy", "name email role")
      .populate("manager", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(projects);
  } catch (error) {
    next(error);
  }
};

export const assignManager = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    const manager = await User.findOne({ _id: managerId, role: "manager" });
    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    project.manager = managerId;
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate("createdBy", "name email role")
      .populate("manager", "name email role")
      .populate("members", "name email role");

    res.status(200).json(updatedProject);
  } catch (error) {
    next(error);
  }
};
