import { Post } from "@/generated/prisma/client";
import { authSession } from "@/lib/auth-utils";
import prisma from "@/lib/prisma";

export const getUniquePost = async (id: string) => {
  try {
    const session = await authSession();

    if (!session) {
      throw new Error("Unauthorized: User Id not found");
    }

    const res = (await prisma.post.findUnique({
      where: {
        id,
      },
    })) as Post;

    return res;
  } catch (error) {
    console.error({ error });
    throw new Error("Somenthing went wrong");
  }
};
