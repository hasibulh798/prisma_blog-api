import { Post } from "../../../generated/prisma/client";
import { commentStatus, postStatus } from "../../../generated/prisma/enums";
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
      include: {
        comments: {
          where: {
            status: "APPROVED",
            parentId: null,
          },
          orderBy: {
            createdAt: "desc",
          },
          include: {
            replies: {
              where: {
                status: "APPROVED",
              },
              orderBy: {
                createdAt: "asc",
              },
              include: {
                replies: {
                  where: {
                    status: "APPROVED",
                  },
                  orderBy: {
                    createdAt: "asc",
                  },
                },
              },
            },
          },
        },
      },
    });
    return postData;
  });
};

const getMyPosts = async (authorId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: authorId,
    },
  });
  if (user?.status != "ACTIVE") {
    throw new Error("user status is not ACTIVE!");
  }
  const result = await prisma.post.findMany({
    where: {
      authorId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: {
          comments: true,
        },
      },
    },
  });
  // await prisma.post.count({
  //   where:{
  //     authorId
  //   }
  // })
  // const count = await prisma.post.aggregate({
  //   _count: {
  //     id: true,
  //   },
  // });
  return result;
};

// update own post
const updatePost = async (
  authorId: string,
  data: Partial<Post>,
  postId: string,
  isAdmin: boolean
) => {
  const post = await prisma.post.findUniqueOrThrow({
    where: {
      id: postId,
    },
  });

  if (!isAdmin && post.authorId !== authorId) {
    throw new Error("You are not owner of this post!");
  }
  if (!isAdmin) {
    delete data.isFeatured;
  }
  const result = await prisma.post.update({
    where: {
      id: postId,
    },
    data,
  });
  console.log(result);
  return result;
};

// delete post
const deletePost = async (
  authorId: string,
  postId: string,
  isAdmin: boolean
) => {
  const post = await prisma.post.findUniqueOrThrow({
    where: {
      id: postId,
    },
  });

  if (!isAdmin && post.authorId !== authorId) {
    throw new Error("You are not owner of this post!");
  }

  return await prisma.post.delete({
    where: {
      id: postId,
    },
  });
};

//get stats
const getStats = async () => {
  return await prisma.$transaction(async (tx) => {
    const totalPost = await tx.post.count();
    const publishedPost = await tx.post.count({
      where: {
        status: postStatus.PUBLISHED,
      },
    });
    const draftPost = await tx.post.count({
      where: {
        status: postStatus.DRAFT,
      },
    });
    const archivedPost = await tx.post.count({
      where: {
        status: postStatus.ARCHIVED,
      },
    });
    const totalComment = await tx.comment.count();
    const approvedComment = await tx.comment.count({
      where: {
        status: commentStatus.APPROVED,
      },
    });
    const rejectedComment = await tx.comment.count({
      where: {
        status: commentStatus.REJECTED,
      },
    });
    const totalUsers = await tx.user.count();
    const adminCount = await tx.user.count({
      where: {
        role: "ADMIN",
      },
    });
    const userCount = await tx.user.count({
      where: {
        role: "USER",
      },
    });
    const totalViews = await tx.post.aggregate({
      _sum: {
        views: true,
      },
    });
    return {
      totalPost,
      publishedPost,
      draftPost,
      archivedPost,
      totalComment,
      approvedComment,
      rejectedComment,
      totalUsers,
      adminCount,
      userCount,
      totalViews: totalViews._sum.views || 0,
    };
  });
};
export const postService = {
  createPost,
  getAllPosts,
  getPostById,
  getMyPosts,
  updatePost,
  deletePost,
  getStats,
};
