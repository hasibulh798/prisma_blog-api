import { Router } from "express";
import { auth, UserRole } from "../../middleware/auth";
import { commentController } from "./comment.controller";

const router = Router();
router.get(
  "/:commentId",
  auth(UserRole.ADMIN, UserRole.USER),
  commentController.getCommentById
);

router.get(
  "/author/:authorId",
  auth(UserRole.ADMIN, UserRole.USER),
  commentController.getCommentByAuthorId
);

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.USER),
  commentController.createComment
);

router.patch(
  "/:commentId",
  auth(UserRole.ADMIN, UserRole.USER),
  commentController.updateComment
);
router.patch(
  "/:commentId/moderate",
  auth(UserRole.ADMIN),
  commentController.moderateComment
);

router.delete(
  "/:commentId",
  auth(UserRole.ADMIN, UserRole.USER),
  commentController.deleteComment
);

export const commentRoute = router;
