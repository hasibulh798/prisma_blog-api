import { Request, Response } from "express";
import { postService } from "./post.service";

//Create Post
const createPost = async (req: Request, res: Response) => {
  console.log(req.body);
  try {
    const result = await postService.createPost(req.body);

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
    const result = await postService.getAllPosts();
    console.log(result);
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

export const postController = {
  createPost,
  getAllPosts,
};
