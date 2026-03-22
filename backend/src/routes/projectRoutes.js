import express from "express";
import { assignManager, createProject, getProjects } from "../controllers/projectController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getProjects);
router.post("/", roleMiddleware("admin"), createProject);
router.put("/:id/assign-manager", roleMiddleware("admin"), assignManager);

export default router;
