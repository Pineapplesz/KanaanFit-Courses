import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, BookOpen, Video, Edit } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });

  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  // TAKE ALL COURSES
  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { lessons: true, purchases: true },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 max-w-6xl">
      <div className="flex flex-col gap-8">
        {/* ADMINBOARD HEADER */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-secondary/50 border border-border/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                Панель управления курсами
              </h1>
              <Badge className="bg-emerald-600 text-white border-none">
                Админ
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Здесь вы можете управлять программами, уроками и ценами
            </p>
          </div>

          <Button
            asChild
            className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-sm cursor-pointer"
          >
            <Link href="/admin/courses/new">
              <Plus className="w-4 h-4" />
              <span>Создать курс</span>
            </Link>
          </Button>
        </div>

        {/* ALL COURSES LIST */}
        <div className="flex flex-col gap-4">
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            Все курсы ({courses.length})
          </h2>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Card
                  key={course.id}
                  className="rounded-3xl border-border/60 overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge
                        variant={course.isPublished ? "default" : "secondary"}
                        className={
                          course.isPublished
                            ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20"
                            : ""
                        }
                      >
                        {course.isPublished ? "Опубликован" : "Черновик"}
                      </Badge>
                      <span className="font-heading font-bold text-base text-foreground">
                        {course.price} €
                      </span>
                    </div>
                    <CardTitle className="font-heading text-lg font-bold text-foreground line-clamp-1">
                      {course.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 pt-0 flex flex-col gap-4">
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
                      <span>Уроков: {course._count.lessons}</span>
                      <span>Куплен: {course._count.purchases} раз</span>
                    </div>

                    {/* КНОПКИ УПРАВЛЕНИЯ КУРСОМ */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Link href={`/admin/courses/${course.id}/lessons`}>
                          <Video className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Уроки</span>
                        </Link>
                      </Button>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Link href={`/admin/courses/${course.id}`}>
                          <Edit className="w-3.5 h-3.5" />
                          <span>Изменить</span>
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border border-dashed border-border/80 text-muted-foreground text-sm">
              Курсов пока нет. Нажмите «Создать курс», чтобы добавить первый.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
