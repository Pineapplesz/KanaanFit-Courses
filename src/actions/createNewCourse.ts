"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { CourseCreateSchema, type CourseInput } from "@/lib/schemas";

export async function createCourse(values: CourseInput) {
  // 1. ADMIN CHECK
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "Не авторизован" };
  }

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });

  if (user?.role !== "ADMIN") {
    return { error: "У вас нет прав администратора" };
  }

  // ZOD VALIDATION
  const validatedFields = CourseCreateSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Некорректно заполнены поля" };
  }

  const { title, slug, description, price, imageUrl, isPublished } =
    validatedFields.data;

  try {
    // SLUG ALREADY EXIST?
    const existingCourse = await db.course.findUnique({
      where: { slug },
    });

    if (existingCourse) {
      return {
        error: "Курс с таким слагом (URL) уже существует. Придумайте другой.",
      };
    }

    // CREATE NEW COURSE
    await db.course.create({
      data: {
        title,
        slug,
        description,
        price,
        imageUrl: imageUrl || "/image/Hero.JPG",
        isPublished,
      },
    });

    // CLEARING CACHE
    revalidatePath("/admin");
    revalidatePath("/");

    return { success: "Курс успешно создан!" };
  } catch (error) {
    console.error("Ошибка при создании курса:", error);
    return { error: "Не удалось создать курс в базе данных" };
  }
}
