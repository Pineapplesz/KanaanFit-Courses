"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Course } from "@prisma/client";
import { AlertCircle, Loader2Icon, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CourseCreateSchema, type CourseInput } from "@/lib/schemas";
import { updateCourse } from "@/actions/updateCourse";
import { deleteCourse } from "@/actions/deleteCourse";

export default function EditCourseForm({ course }: { course: Course }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseInput>({
    resolver: zodResolver(CourseCreateSchema),
    defaultValues: {
      title: course.title,
      slug: course.slug,
      description: course.description,
      price: course.price,
      imageUrl: course.imageUrl || "/image/Hero.JPG",
      isPublished: course.isPublished,
    },
  });

  // SAVE CHANGES
  const onSubmit = async (data: CourseInput) => {
    setErrorMessage(null);
    const res = await updateCourse(course.id, data);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  //  COURSE DELETE
  const handleDelete = async () => {
    const confirmed = confirm(
      "Вы уверены, что хотите удалить этот курс? Все привязанные уроки также будут удалены!",
    );
    if (!confirmed) return;

    setIsDeleting(true);
    const res = await deleteCourse(course.id);

    if (res.error) {
      setErrorMessage(res.error);
      setIsDeleting(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <Card className="rounded-3xl border-border/60 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-heading text-2xl font-bold">
            Редактирование курса
          </CardTitle>
          <CardDescription>
            Измените данные курса или удалите его из базы
          </CardDescription>
        </div>

        {/* DELETE COURSE BUTTON */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDeleting || isSubmitting}
          onClick={handleDelete}
          className="text-destructive hover:bg-destructive/10 border-destructive/20 gap-1.5 cursor-pointer"
        >
          {isDeleting ? (
            <Loader2Icon className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
          <span>Удалить курс</span>
        </Button>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {errorMessage && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* UPDATE DATA FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Название курса
            </label>
            <Input
              {...register("title")}
              className="rounded-xl h-11"
              disabled={isSubmitting}
            />
            {errors.title && (
              <span className="text-destructive text-xs">
                {errors.title.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Ссылка курса (slug)
            </label>
            <Input
              {...register("slug")}
              className="rounded-xl h-11"
              disabled={isSubmitting}
            />
            {errors.slug && (
              <span className="text-destructive text-xs">
                {errors.slug.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Описание курса
            </label>
            <textarea
              {...register("description")}
              rows={4}
              className="w-full rounded-xl border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              disabled={isSubmitting}
            />
            {errors.description && (
              <span className="text-destructive text-xs">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Цена (в €)
              </label>
              <Input
                {...register("price", { valueAsNumber: true })}
                type="number"
                step="0.01"
                className="rounded-xl h-11"
                disabled={isSubmitting}
              />
              {errors.price && (
                <span className="text-destructive text-xs">
                  {errors.price.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Ссылка на обложку
              </label>
              <Input
                {...register("imageUrl")}
                className="rounded-xl h-11"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-secondary/40 border border-border/50">
            <input
              {...register("isPublished")}
              type="checkbox"
              id="isPublished"
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              disabled={isSubmitting}
            />
            <label
              htmlFor="isPublished"
              className="text-sm font-medium cursor-pointer"
            >
              Опубликован на сайте
            </label>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isDeleting}
            className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium cursor-pointer shadow-md mt-2"
          >
            {isSubmitting ? (
              <Loader2Icon className="w-4 h-4 animate-spin" />
            ) : (
              "Сохранить изменения"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
