import { Request, Response } from "express";
import { postStatus } from "../../../generated/prisma/enums";
import { paginationHelper } from "../../utilities/pagination";
import { postService } from "./post.service";

//Create Post
const createPost = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }
    const result = await postService.createPost(
      req.body,
      req.user.id as string
    );
    console.log(req.user);
    res.status(201).send({
      success: true,
      message: "Post created successfully",
      data: result,
    });
  } catch (error: Error | any) {
    res.status(500).send({
      success: false,
      message: "Failed to create post",
      error: error.message,
    });
  }
};

// Get All Posts
const getAllPosts = async (req: Request, res: Response) => {
  try {
    const search = req.query.search;
    const tags = req.query.tags ? req.query.tags.toString().split(",") : [];
    const isFeatured =
      req.query.isFeatured === "true"
        ? true
        : req.query.isFeatured === "false"
        ? false
        : undefined;
    const status = req.query.status;
    const authorId = req.query.authorId;

    const { page, limit, skip, sortBy, sortOrder } = paginationHelper(
      req.query
    );
    console.log(limit, skip, sortBy, sortOrder);

    const result = await postService.getAllPosts(
      search as string | undefined,
      tags as string[] | [],
      isFeatured as boolean | undefined,
      status as postStatus | undefined,
      authorId as string | undefined,
      page,
      limit,
      skip,
      sortBy,
      sortOrder
    );
    res.status(200).send({
      success: true,
      message: "Posts retrieved successfully",
      data: result,
    });
  } catch (error: Error | any) {
    res.status(500).send({
      success: false,
      message: "Failed to retrieve posts",
      error: error.message,
    });
  }
};

// get post by id
const getPostById = async (req: Request, res: Response) => {
  try {
    const postId = req.params.postId;
    if (!postId) {
      throw new Error("Post id is required!");
    }
    const result = await postService.getPostById(postId);
    res.status(200).send({
      message: true,
      data: result,
    });
  } catch (err: Error | any) {
    res.status(500).send({
      success: false,
      message: "Failed to retrieve post",
      error: err.message,
    });
  }
};
export const postController = {
  createPost,
  getAllPosts,
  getPostById,
};
