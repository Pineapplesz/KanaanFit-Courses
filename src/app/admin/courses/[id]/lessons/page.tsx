import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Video } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import LessonsManager from "./_components/LessonsManager";

interface LessonsPageProps {
  params: Promise<{ id: string }>;
}

export default async function LessonsPage({ params }: LessonsPageProps) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });
  if (user?.role !== "ADMIN") redirect("/");

  const { id } = await params;

  // Ищем курс вместе со всеми уроками
  const course = await db.course.findUnique({
    where: { id },
    include: {
      lessons: {
        orderBy: { position: "asc" },
      },
    },
  });

  if (!course) notFound();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 max-w-5xl">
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

        {/* HEADER */}
        <div className="flex flex-col gap-1 p-6 rounded-3xl bg-secondary/50 border border-border/60">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-600" />
            <h1 className="font-heading text-2xl font-bold text-foreground">
              Уроки курса: {course.title}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Добавляйте тренировки, ссылки на видео и описания упражнений
          </p>
        </div>

        {/* CREATE/CHANGE LESSON FORM */}
        <LessonsManager courseId={course.id} initialLessons={course.lessons} />
      </div>
    </div>
  );
}
