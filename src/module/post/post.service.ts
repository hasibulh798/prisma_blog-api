import { Post, postStatus } from "../../../generated/prisma/client";
import { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";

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
  authorId: string | undefined,
  page: number,
  limit: number,
  skip: number,
  sortBy: string,
  sortOrder: string
) => {
  console.log(skip, limit, sortBy, sortOrder);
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

  if (status) {
    andConditions.push({
      status: status as postStatus,
    });
  }

  if (authorId) {
    andConditions.push({
      authorId: authorId as string,
    });
  }

  const result = await prisma.post.findMany({
    take: limit,
    skip,
    where: {
      AND: andConditions,
    },
    orderBy: {
      [sortBy]: sortOrder,
    },
  });
  const count = await prisma.post.count({
    where: {
      AND: andConditions,
    },
  });
  const totalPages = Math.ceil(count / limit);
  return {
    result,
    count,
    pagination: { page: page, limit: limit, totalPages },
  };
};

const getPostById = async (postId: string) => {
  return await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: {
        id: postId,
      },
      data: {
        views: {
          increment: 1,
        },
      },
    });
    const postData = await tx.post.findUnique({
      where: {
        id: postId,
      },
    });
    return postData;
  });
};
export const postService = {
  createPost,
  getAllPosts,
  getPostById,
};
