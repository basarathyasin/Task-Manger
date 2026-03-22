import express from "express";
import {
  assignTask,
  createTask,
  getTasks,
  updateTaskStatus,
} from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getTasks);
router.post("/", roleMiddleware("manager"), createTask);
router.put("/:id/assign", roleMiddleware("manager"), assignTask);
router.patch("/:id/status", roleMiddleware("member"), updateTaskStatus);

export default router;
