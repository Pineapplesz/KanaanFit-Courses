import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Calendar,
  Clock,
  Dumbbell,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function DashboardPage() {
  // USER LOGIN?
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  // NEON DB - EMAIL - BOOKING
  const user = await db.user.findUnique({
    where: { email: session.user.email },
    include: {
      purchases: {
        include: {
          course: {
            include: {
              _count: {
                select: { lessons: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      bookings: {
        orderBy: { date: "desc" },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const purchasedCourses = user.purchases.map((p) => p.course);
  const initials = user.name ? user.name[0].toUpperCase() : "U";

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 max-w-6xl">
      <div className="flex flex-col gap-10">
        {/* 1. UPPER BLOCK - USER INFO*/}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-secondary/50 border border-border/60">
          <div className="flex items-center gap-4 sm:gap-5">
            <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-2 border-emerald-500/20 shadow-sm">
              <AvatarImage src={user.image || ""} alt={user.name || "User"} />
              <AvatarFallback className="bg-emerald-500/10 text-emerald-700 font-bold text-xl sm:text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col xl:flex-row items-start xl:items-center gap-2">
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                  Привет, {user.name?.split(" ")[0] || "Спортсмен"}! 👋
                </h1>
                {user.role === "ADMIN" && (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/40 text-emerald-600 bg-emerald-500/10 "
                  >
                    Администратор
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {user.email}
              </p>
            </div>
          </div>
          {/* ADMIN PANEL */}
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {user.role == "ADMIN" && (
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-border/80"
              >
                <Link href="/admin">
                  <ShieldCheck className="mr-2 h-4 w-4 text-emerald-600" />
                  Admin panel
                </Link>
              </Button>
            )}
            <Button
              asChild
              variant="outline"
              className="rounded-xl border-border/80"
            >
              <Link href="/#courses">
                <Dumbbell className="mr-2 h-4 w-4 text-emerald-600" />
                Каталог программ
              </Link>
            </Button>
          </div>
        </div>

        {/* 2. PROGRAMMS */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Мои программы ({purchasedCourses.length})
              </h2>
            </div>
          </div>

          {/* SCENARIO А: IF USER HAVE COURSES */}
          {purchasedCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {purchasedCourses.map((course) => (
                <Card
                  key={course.id}
                  className="rounded-3xl border-border/60 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative w-full aspect-[16/10] bg-muted">
                      <Image
                        src={course.imageUrl || "/image/Hero.JPG"}
                        alt={course.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <Badge className="absolute top-3 left-3 bg-emerald-600 text-white font-medium border-none shadow-sm">
                        Доступ открыт
                      </Badge>
                    </div>

                    <CardContent className="p-5 flex flex-col gap-3">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          {course._count.lessons > 0
                            ? `${course._count.lessons} уроков`
                            : "4 недели"}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-700 font-medium">
                          Бессрочно
                        </span>
                      </div>

                      <h3 className="font-heading text-lg font-bold text-foreground line-clamp-1">
                        {course.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </CardContent>
                  </div>

                  <div className="p-5 pt-0">
                    <Button
                      asChild
                      className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-sm"
                    >
                      <Link href={`/courses/${course.slug}`}>
                        <PlayCircle className="w-4 h-4" />
                        <span>Смотреть уроки</span>
                      </Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            /* SCENARIO B: IF USER DON'T HAVE COURSES YET */
            <div className="flex flex-col items-center justify-center p-10 sm:p-14 text-center rounded-3xl border border-dashed border-border/80 bg-background/50 gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
              <div className="flex flex-col gap-1 max-w-sm">
                <h3 className="font-heading font-bold text-lg text-foreground">
                  У вас пока нет активных программ
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Выберите подходящую программу тренировок от реабилитолога,
                  чтобы начать заниматься дома без боли в спине
                </p>
              </div>
              <Button
                asChild
                className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-11 px-6 shadow-sm"
              >
                <Link href="/#courses">Выбрать первую программу</Link>
              </Button>
            </div>
          )}
        </div>

        {/* SECTION: PRESONAL TRAINING */}
        <div className="flex flex-col gap-4 pt-6 border-t border-border/60">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h2 className="font-heading text-xl font-bold text-foreground">
              Персональные тренировки и консультации
            </h2>
          </div>
          <div className="p-6 rounded-2xl border border-border/60 bg-background/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm text-foreground">
                Индивидуальное ведение от реабилитолога
              </span>
              <span className="text-xs text-muted-foreground">
                Разбор вашей биомеханики, осанки и составление персонального
                плана
              </span>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-emerald-500/30 text-emerald-700 hover:border-emerald-500 shrink-0"
            >
              <Link href="/#trainings">Записаться</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
