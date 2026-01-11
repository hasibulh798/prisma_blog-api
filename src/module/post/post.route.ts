import { Router } from "express";
import { auth, UserRole } from "../../middleware/auth";
import { postController } from "./post.controller";

const router = Router();

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.USER),
  postController.createPost
);
router.get("/", postController.getAllPosts);
router.get("/:postId", postController.getPostById);

export const postRouter = router;
