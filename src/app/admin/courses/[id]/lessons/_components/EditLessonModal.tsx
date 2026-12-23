"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Lesson } from "@prisma/client";
import { AlertCircle, Loader2Icon, SquarePen } from "lucide-react";

import { updateLesson } from "@/actions/updateLesson";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LessonInput, LessonSchema } from "@/lib/schemas";

export default function EditLessonModal({
  lesson,
  courseId,
}: {
  lesson: Lesson;
  courseId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    handleSubmit,
    register,
    formState: { isSubmitting, errors },
  } = useForm<LessonInput>({
    resolver: zodResolver(LessonSchema),
    defaultValues: {
      title: lesson.title,
      description: lesson.description || "",
      isFree: lesson.isFree,
      videoUrl: lesson.videoUrl,
    },
  });

  const onSubmit = async (data: LessonInput) => {
    setErrorMessage(null);
    const res = await updateLesson(lesson.id, courseId, data);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-emerald-600 cursor-pointer"
        >
          <SquarePen className="w-4 h-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold">
            Редактировать урок
          </DialogTitle>
          <DialogDescription className="text-xs">
            Внесите изменения и нажмите «Сохранить»
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 mt-2"
        >
          {/* TITLE */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Название урока
            </label>
            <Input
              {...register("title")}
              placeholder="День 1: Разминка шеи"
              className="rounded-xl h-10 text-sm"
            />
            {errors.title && (
              <span className="text-destructive text-xs">
                {errors.title.message}
              </span>
            )}
          </div>

          {/* VIDEO URL */}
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

          {/* DESCRIPTION */}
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
            {errors.description && (
              <span className="text-destructive text-xs">
                {errors.description.message}
              </span>
            )}
          </div>

          {/* IS FREE */}
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/40 border border-border/40">
            <input
              type="checkbox"
              id={`isFree-${lesson.id}`}
              {...register("isFree")}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <label
              htmlFor={`isFree-${lesson.id}`}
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
              "Сохранить изменения"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
