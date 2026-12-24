"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lesson } from "@prisma/client";
import {
  AlertCircle,
  Loader2Icon,
  Trash2,
  Plus,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LessonSchema, type LessonInput } from "@/lib/schemas";
import { createLesson } from "@/actions/createLesson";
import { deleteLesson } from "@/actions/deleteLesson";
import { useRouter } from "next/navigation";
import EditLessonModal from "./EditLessonModal";
import { moveLesson } from "@/actions/moveLesson";

export default function LessonsManager({
  courseId,
  initialLessons,
}: {
  courseId: string;
  initialLessons: Lesson[];
}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();
  const [isMoving, setIsMoving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LessonInput>({
    resolver: zodResolver(LessonSchema),
    defaultValues: {
      title: "",
      description: "",
      videoUrl: "",
      isFree: false,
    },
  });

  // CREATE LESSON
  const onSubmit = async (data: LessonInput) => {
    setErrorMessage(null);
    const res = await createLesson(courseId, data);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    setValue("title", "");
    setValue("description", "");
    setValue("videoUrl", "");
    setValue("isFree", false);
    router.refresh();
  };

  // REMOVE LESSON
  const handleDelete = async (lessonId: string) => {
    if (!confirm("Удалить этот урок?")) return;

    setDeletingId(lessonId);
    const res = await deleteLesson(lessonId, courseId);

    if (res.error) {
      setErrorMessage(res.error);
    }
    setDeletingId(null);
    router.refresh();
  };

  // MOVE LESSON
  const handleMove = async (lessonId: string, direction: "up" | "down") => {
    setIsMoving(true);
    setErrorMessage(null);

    const res = await moveLesson(courseId, lessonId, direction);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      router.refresh();
    }
    setIsMoving(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT COLUMN: CREATE LESSON FORM */}
      <div className="lg:col-span-5">
        <Card className="rounded-3xl border-border/60 shadow-md">
          <CardHeader>
            <CardTitle className="font-heading text-lg font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Новый урок
            </CardTitle>
            <CardDescription className="text-xs">
              Урок автоматически встанет в конец списка
            </CardDescription>
          </CardHeader>

          <CardContent>
            {errorMessage && (
              <div className="flex items-center gap-2 p-3 mb-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Название урока
                </label>
                <Input
                  {...register("title")}
                  placeholder="День 1: Мягкая разминка шеи"
                  className="rounded-xl h-10 text-sm"
                />
                {errors.title && (
                  <span className="text-destructive text-xs">
                    {errors.title.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Ссылка на видео
                </label>
                <Input
                  {...register("videoUrl")}
                  placeholder="https://youtu.be/..."
                  className="rounded-xl h-10 text-sm"
                />
                {errors.videoUrl && (
                  <span className="text-destructive text-xs">
                    {errors.videoUrl.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Описание упражнений
                </label>
                <textarea
                  {...register("description")}
                  rows={3}
                  placeholder="Какие упражнения делаем, на что обратить внимание..."
                  className="w-full rounded-xl border border-input bg-background p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/40 border border-border/40">
                <input
                  {...register("isFree")}
                  type="checkbox"
                  id="isFree"
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label
                  htmlFor="isFree"
                  className="text-xs font-medium cursor-pointer"
                >
                  Бесплатный пробный урок (доступен всем без оплаты)
                </label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium cursor-pointer shadow-sm mt-1"
              >
                {isSubmitting ? (
                  <Loader2Icon className="w-4 h-4 animate-spin" />
                ) : (
                  "Добавить урок"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* RIGHT COLUMN: LESSON LIST */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Уроки в программе ({initialLessons.length})
        </h2>

        {initialLessons.length > 0 ? (
          initialLessons.map((lesson, index) => (
            <div
              key={lesson.id}
              className="flex items-center flex-wrap sm:flex-nowrap gap-3 sm:gap-0 justify-between p-4 rounded-2xl border border-border/60 bg-background shadow-sm hover:border-border transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button
                    type="button"
                    // first lesson can't move up
                    disabled={index === 0 || isMoving}
                    onClick={() => handleMove(lesson.id, "up")}
                    className="p-0.5 text-muted-foreground hover:text-emerald-600 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    aria-label="Переместить вверх"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    // last lesson can't move dawn
                    disabled={index === initialLessons.length - 1 || isMoving}
                    onClick={() => handleMove(lesson.id, "down")}
                    className="p-0.5 text-muted-foreground hover:text-emerald-600 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    aria-label="Переместить вниз"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                  {index + 1}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-sm text-foreground truncate">
                    {lesson.title}
                  </span>
                  <span
                    className="text-xs text-muted-foreground truncate"
                    title={lesson.videoUrl}
                  >
                    {lesson.videoUrl}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 ml-2">
                {lesson.isFree ? (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10 text-[10px]"
                  >
                    Бесплатный
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-[10px]">
                    Закрытый
                  </Badge>
                )}
                <EditLessonModal lesson={lesson} courseId={lesson.courseId} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={deletingId === lesson.id}
                  onClick={() => handleDelete(lesson.id)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive cursor-pointer"
                >
                  {deletingId === lesson.id ? (
                    <Loader2Icon className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center rounded-3xl border border-dashed border-border/80 text-muted-foreground text-sm">
            В этом курсе пока нет уроков. Добавьте первый слева!
          </div>
        )}
      </div>
    </div>
  );
}
