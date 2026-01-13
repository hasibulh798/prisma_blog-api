import { commentStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

// Create Comment
const createComment = async (payload: {
  content: string;
  authorId: string;
  postId: string;
  parentId?: string;
}) => {
  console.log(payload);
  await prisma.post.findUniqueOrThrow({
    where: {
      id: payload.postId,
    },
  });
  if (payload.parentId) {
    await prisma.comment.findUniqueOrThrow({
      where: {
        id: payload.parentId,
      },
    });
  }
  const result = await prisma.comment.create({
    data: payload,
  });
  return result;
};

// get comment by id
const getCommentById = async (commentId: string) => {
  if (!commentId) {
    throw new Error("Comment ID is required");
  }
  const result = await prisma.comment.findUnique({
    where: {
      id: commentId,
    },
    include: {
      post: {
        select: {
          id: true,
          title: true,
          views: true,
        },
      },
    },
  });

  return result;
};

// get comment by author
const getCommentByAuthorId = async (authorId: string) => {
  if (!authorId) {
    throw new Error("Author ID is required!");
  }
  const result = await prisma.comment.findMany({
    where: {
      authorId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      post: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  return result;
};

// delete comment
const deleteComment = async (commentId: string, authorId: string) => {
  const commentData = await prisma.comment.findFirst({
    where: {
      id: commentId,
      authorId,
    },
  });
  if (!commentData) {
    throw new Error("Your provided data is invalid!");
  }
  const result = await prisma.comment.delete({
    where: {
      id: commentData.id,
    },
  });
  return result;
};

// update comment
const updateComment = async (
  authorId: string,
  commentId: string,
  data: { content: string; status?: commentStatus }
) => {
  const commentData = await prisma.comment.findFirst({
    where: {
      id: commentId,
      authorId,
    },
  });
  if (!commentData) {
    throw new Error("Your provided data is invalid!");
  }
  const result = await prisma.comment.update({
    where: {
      id: commentId,
    },
    data,
  });
  // console.log(result);
  return result;
};
// moderate comment
const moderateComment = async (commentId: string, status: commentStatus) => {
  const commentData = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
    },
    select: {
      id: true,
      status: true,
    },
  });
  if(commentData.status === status){
    throw new Error("Comment is already in the desired status");
  }

  const result = await prisma.comment.update({
    where: {
      id: commentId,
    },
    data: {
      status,
    },
  });
  return result;
};

export const commentServices = {
  createComment,
  getCommentById,
  getCommentByAuthorId,
  deleteComment,
  updateComment,
  moderateComment,
};
