import { Request, Response } from "express";
import { commentServices } from "./comment.service";

const createComment = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    req.body.authorId = user?.id;
    const result = await commentServices.createComment(req.body);
    return res.status(201).send({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(500).send({
      success: false,
      message: "Internal server error!",
      error: err,
    });
  }
};

// get comment by id
const getCommentById = async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const result = await commentServices.getCommentById(commentId as string);
    if (result === null) {
      return res.status(404).send({
        success: false,
        message: "Comment not found!",
      });
    }
    res.status(200).send({
      success: true,
      message: "Comment retrived successfully.",
      data: result,
    });
  } catch (err: any) {
    res.status(500).send({
      success: false,
      message: "Internal server error!",
      error: err.message,
    });
  }
};

// get comment by authorID
const getCommentByAuthorId = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const authorId = user?.id;
    const result = await commentServices.getCommentByAuthorId(
      authorId as string
    );

    res.status(200).send({
      success: true,
      message: "comment retrieve successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).send({
      success: false,
      message: "Internal server error!",
      error: err.message,
    });
  }
};

// delete comment by id
const deleteComment = async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const authorId = req.user?.id;
    const result = await commentServices.deleteComment(
      commentId as string,
      authorId as string
    );
    res.status(200).send({
      success: true,
      message: "comment deleted successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      detail: err,
    });
  }
};

// update comment
const updateComment = async (req: Request, res: Response) => {
  try {
    const authorId = req.user?.id;
    const commentId = req.params.commentId;
    const result = await commentServices.updateComment(
      authorId as string,
      commentId as string,
      req.body
    );
    console.log(result);
    res.status(200).send({
      success: true,
      message: "comment updated successfully",
      data: result,
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      details: err,
    });
  }
};

// moderate comment
const moderateComment = async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { status } = req.body;
    const result = await commentServices.moderateComment(
      commentId as string,
      status
    );
    res.status(200).send({
      success: true,
      message: "Comment moderated successfully",
      data: result,
    });
  } catch (err: Error | any) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
}
export const commentController = {
  createComment,
  getCommentById,
  getCommentByAuthorId,
  deleteComment,
  updateComment,
  moderateComment
}
