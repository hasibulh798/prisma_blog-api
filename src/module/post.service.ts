import { Post, postStatus } from "../../generated/prisma/client";
import { PostWhereInput } from "../../generated/prisma/models";
import { prisma } from "../lib/prisma";

const createPost = async (
  data: Omit<Post, "id" | "createdAt" | "updatedAt" | "authorId">,
  userId: string
) => {
  const result = await prisma.post.create({
    data: {
      ...data,
      authorId: userId,
    },
  });
  return result;
};

const getAllPosts = async (
  search: string | undefined,
  tags: string[] | [],
  isFeatured: boolean | undefined,
  status: postStatus | undefined,
  authorId: string | undefined
) => {
  const andConditions: PostWhereInput[] = [];
  if (search) {
    andConditions.push({
      OR: [
        {
          title: {
            contains: search as string,
            mode: "insensitive",
          },
        },
        {
          content: {
            contains: search as string,
            mode: "insensitive",
          },
        },
      ],
    });
  }
  if (tags.length > 0) {
    andConditions.push({
      tags: {
        hasEvery: tags as string[],
      },
    });
  }
  if (isFeatured !== undefined) {
    andConditions.push({
      isFeatured: isFeatured as boolean,
    });
  }

  if(status) {
    andConditions.push({
      status: status as postStatus,
    });
  } 

  if(authorId) {
    andConditions.push({
      authorId: authorId as string,
    });
  }

  const result = await prisma.post.findMany({
    where: {
      AND: andConditions,
    },
  });
  return result;
};

export const postService = {
  createPost,
  getAllPosts,
};
