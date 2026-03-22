import Comment from "../models/Comment.js";
import Task from "../models/Task.js";

export const createComment = async (req, res, next) => {
  try {
    const { text, taskId } = req.body;

    if (!text || !taskId) {
      return res.status(400).json({ message: "Text and task are required" });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only comment on tasks assigned to you" });
    }

    const comment = await Comment.create({
      text,
      user: req.user._id,
      task: taskId,
    });

    task.comments.push(comment._id);
    await task.save();

    const populatedComment = await Comment.findById(comment._id).populate(
      "user",
      "name email role",
    );

    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
};

export const getTaskComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const comments = await Comment.find({ task: id })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
};
