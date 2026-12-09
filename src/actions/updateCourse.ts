"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { CourseCreateSchema, type CourseInput } from "@/lib/schemas";

export async function updateCourse(id: string, values: CourseInput) {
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

  try {
    // UPDATE DATA
    await db.course.update({
      where: { id },
      data: validatedFields.data,
    });

    // CLEARING CACHE
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath(`/courses/${validatedFields.data.slug}`);

    return { success: "Курс успешно обновлен!" };
  } catch (error) {
    console.error("Ошибка при обновлении курса:", error);
    return { error: "Не удалось обновить курс" };
  }
}
