import express from "express";
import { createComment, getTaskComments } from "../controllers/commentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.post("/", roleMiddleware("member"), createComment);
router.get("/task/:id", getTaskComments);

export default router;
