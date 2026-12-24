"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function moveLesson(
  courseId: string,
  lessonId: string,
  direction: "up" | "down",
) {
  // ADMIN CHECK
  const session = await auth();
  if (!session?.user?.email) return { error: "Не авторизован" };

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });
  if (user?.role !== "ADMIN") return { error: "Нет прав администратора" };

  try {
    // ALL LESSONS IN CURRENT POSITION
    const lessons = await db.lesson.findMany({
      where: { courseId },
      orderBy: { position: "asc" },
      select: { id: true, position: true },
    });

    const currentIndex = lessons.findIndex((l) => l.id === lessonId);
    if (currentIndex === -1) return { error: "Урок не найден" };

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= lessons.length) {
      return { success: true };
    }

    const currentLesson = lessons[currentIndex];
    const targetLesson = lessons[targetIndex];

    // POSITION SWAP
    await db.$transaction([
      db.lesson.update({
        where: { id: currentLesson.id },
        data: { position: targetLesson.position },
      }),
      db.lesson.update({
        where: { id: targetLesson.id },
        data: { position: currentLesson.position },
      }),
    ]);

    revalidatePath(`/admin/courses/${courseId}/lessons`);
    revalidatePath("/courses");

    return { success: true };
  } catch (error) {
    console.error("Ошибка при изменении порядка уроков:", error);
    return { error: "Не удалось переместить урок" };
  }
}
