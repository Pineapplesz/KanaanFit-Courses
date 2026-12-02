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

  // 2. Валидация Zod на сервере
  const validatedFields = CourseCreateSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Некорректно заполнены поля" };
  }

  const { title, slug, description, price, imageUrl, isPublished } =
    validatedFields.data;

  try {
    // 3. Проверяем, свободен ли такой слаг в базе
    const existingCourse = await db.course.findUnique({
      where: { slug },
    });

    if (existingCourse) {
      return {
        error: "Курс с таким слагом (URL) уже существует. Придумайте другой.",
      };
    }

    // 4. Создаем курс в Neon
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

    // 5. Очищаем кэш Next.js, чтобы новый курс мгновенно появился и в админке, и на главной
    revalidatePath("/admin");
    revalidatePath("/");

    return { success: "Курс успешно создан!" };
  } catch (error) {
    console.error("Ошибка при создании курса:", error);
    return { error: "Не удалось создать курс в базе данных" };
  }
}
