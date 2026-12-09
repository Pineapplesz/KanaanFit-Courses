"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function deleteCourse(id: string) {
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

  try {
    // DELETE COURSE
    await db.course.delete({
      where: { id },
    });

    // CLEARING CACHE
    revalidatePath("/admin");
    revalidatePath("/");

    return { success: "Курс удален!" };
  } catch (error) {
    console.error("Ошибка при удалении курса:", error);
    return { error: "Не удалось удалить курс" };
  }
}
