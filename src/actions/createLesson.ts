"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { LessonInput, LessonSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function createLesson(courseId: string, values: LessonInput) {
  const session = await auth();
  if (!session?.user?.email) return { error: "Не авторизован" };

  // ADMIN CHECK
  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });
  if (user?.role !== "ADMIN") return { error: "Нет прав администратора" };

  const validated = LessonSchema.safeParse(values);
  if (!validated.success) return { error: "Некорректные данные урока" };

  const { title, description, videoUrl, isFree } = validated.data;

  try {
    // auto lesson position + 1
    const lastLesson = await db.lesson.findFirst({
      where: { courseId },
      orderBy: { position: "desc" },
    });
    const position = (lastLesson?.position ?? 0) + 1;

    // new lesson
    await db.lesson.create({
      data: {
        title,
        description,
        videoUrl,
        position,
        isFree,
        courseId,
      },
    });

    revalidatePath(`/admin/courses/${courseId}/lessons`);
    revalidatePath(`/courses`);

    return { success: "Урок добавлен!" };
  } catch (error) {
    console.error("Ошибка добавления урока:", error);
    return { error: "Не удалось добавить урок" };
  }
}
