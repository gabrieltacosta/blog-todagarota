"use server";

import { CategoryProps } from "@/hooks/use-categories";
import { authSession } from "@/lib/auth-utils";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const getCategories = async () => {
  try {
    const session = await authSession();

    if (!session) {
      throw new Error("Unauthorized: User Id not found");
    }

    const res = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res;
  } catch (error) {
    console.error(error);
    throw new Error("Something went wrong");
  }
};

export const createCategory = async (name: string) => {
  try {
    const session = await authSession();

    if (!session) {
      throw new Error("Unauthorized: User Id not found");
    }

    const res = await prisma.category.create({
      data: {
        name,
        userId: session.user.id,
      },
    });

    revalidatePath("/categories");

    return res;
  } catch (error) {
    console.error(error);
  }
};

export const updateCategory = async (category: CategoryProps) => {
  try {
    const session = await authSession();

    if (!session) {
      throw new Error("Unauthorized: User Id not found");
    }

    const res = await prisma.category.update({
      where: {
        id: category.id,
      },
      data: {
        name: category.name,
      },
    });

    revalidatePath("/categories");

    return res;
  } catch (error) {
    console.error(error);
    throw new Error("Something went wrong");
  }
};

export const removeCategory = async (id: string) => {
  try {
    const session = await authSession();

    if (!session) {
      throw new Error("Unauthorized: User Id not found");
    }

    const res = await prisma.category.delete({
      where: { id },
    });

    revalidatePath("/categories");

    return res;
  } catch (error) {
    console.error(error);
    throw new Error("Something went wrong");
  }
};
