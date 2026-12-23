"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { LessonInput, LessonSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function updateLesson(
  lessonId: string,
  courseId: string,
  values: LessonInput,
) {
  // ADMIN CHECK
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
  const validatedFields = LessonSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: "Некорректно заполнены поля" };
  }

  try {
    await db.lesson.update({
      where: { id: lessonId },
      data: validatedFields.data,
    });

    // CLEARING CACHE
    revalidatePath(`/admin/courses/${courseId}/lessons`);
    revalidatePath("/courses");

    return { success: "Урок успешно обновлен!" };
  } catch (error) {
    console.error("Ошибка при обновлении урока:", error);
    return { error: "Не удалось обновить урок" };
  }
}
