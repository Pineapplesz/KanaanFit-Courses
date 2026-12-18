"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function deleteLesson(lessonId: string, courseId: string) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Не авторизован" };
  }

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });
  if (user?.role !== "ADMIN") {
    return { error: "Нет прав администратора" };
  }
  try {
    await db.lesson.delete({
      where: { id: lessonId },
    });
    revalidatePath(`/admin/courses/${courseId}/lessons`);
    return { success: "Урок удален!" };
  } catch (error) {
    console.error("Ошибка удаления урока:", error);
    return { error: "Не удалось удалить урок" };
  }
}
