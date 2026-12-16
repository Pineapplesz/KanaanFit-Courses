import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import EditCourseForm from "./_components/EditCourseForm";

interface EditCoursePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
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

  const { id } = await params;

  const course = await db.course.findUnique({
    where: { id },
  });

  if (!course) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 max-w-3xl">
      <div className="flex flex-col gap-6">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="self-start gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <Link href="/admin">
            <ArrowLeft className="w-4 h-4" />
            <span>Назад ко всем курсам</span>
          </Link>
        </Button>

        {/* transport course to update form */}
        <EditCourseForm course={course} />
      </div>
    </div>
  );
}
