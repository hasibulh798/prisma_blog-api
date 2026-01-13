import { Router } from "express";
import { auth, UserRole } from "../../middleware/auth";
import { postController } from "./post.controller";

const router = Router();

router.get("/stats", auth(UserRole.ADMIN), postController.getStats);
router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.USER),
  postController.createPost
);
router.get("/", postController.getAllPosts);
router.get(
  "/my-posts",
  auth(UserRole.ADMIN, UserRole.USER),
  postController.getMyPosts
);

router.get("/:postId", postController.getPostById);
router.patch(
  "/:postId",
  auth(UserRole.ADMIN, UserRole.USER),
  postController.updatePost
);
router.delete(
  "/postId",
  auth(UserRole.ADMIN, UserRole.USER),
  postController.deletePost
);

export const postRouter = router;
