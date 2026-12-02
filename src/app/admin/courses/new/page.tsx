"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2Icon, AlertCircle } from "lucide-react";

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
import { createCourse } from "@/actions/createNewCourse";

export default function NewCoursePage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CourseInput>({
    resolver: zodResolver(CourseCreateSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      price: 0,
      imageUrl: "/image/Hero.JPG",
      isPublished: false,
    },
  });

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setValue("title", title);

    const autoSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9а-яё\s-]/gi, "")
      .trim()
      .replace(/\s+/g, "-");
    setValue("slug", autoSlug, { shouldValidate: true });
  };

  const onSubmit = async (data: CourseInput) => {
    setErrorMessage(null);

    const res = await createCourse(data);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 max-w-3xl">
      <div className="flex flex-col gap-6">
        {/* BUTTON BACK TO ADMIN PANEL*/}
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

        <Card className="rounded-3xl border-border/60 shadow-lg">
          <CardHeader>
            <CardTitle className="font-heading text-2xl font-bold">
              Создание новой программы
            </CardTitle>
            <CardDescription>
              Заполните основные данные о курсе. Уроки можно будет добавить
              сразу после создания.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            {errorMessage && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-5"
            >
              {/* COURSE NAME */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Название курса
                </label>
                <Input
                  {...register("title")}
                  onChange={handleTitleChange}
                  placeholder="Здоровая шея и грудной отдел"
                  className="rounded-xl h-11"
                  disabled={isSubmitting}
                />
                {errors.title && (
                  <span className="text-destructive text-xs">
                    {errors.title.message}
                  </span>
                )}
              </div>

              {/* SLUG */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Ссылка курса (slug)
                  </label>
                  <span className="text-[10px] text-muted-foreground">
                    Только латиница и дефис
                  </span>
                </div>
                <Input
                  {...register("slug")}
                  placeholder="zdorovaya-sheya"
                  className="rounded-xl h-11"
                  disabled={isSubmitting}
                />
                {errors.slug && (
                  <span className="text-destructive text-xs">
                    {errors.slug.message}
                  </span>
                )}
              </div>

              {/* DESCRIPTION */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  Описание курса
                </label>
                <textarea
                  {...register("description")}
                  rows={4}
                  placeholder="Подробно опишите, для кого эта программа, какие проблемы решает..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  disabled={isSubmitting}
                />
                {errors.description && (
                  <span className="text-destructive text-xs">
                    {errors.description.message}
                  </span>
                )}
              </div>

              {/* PRICE AND IMG */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Цена (в €)
                  </label>
                  <Input
                    {...register("price")}
                    type="number"
                    step="0.01"
                    placeholder="49"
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
                    placeholder="/image/Hero.JPG"
                    className="rounded-xl h-11"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* CHECKBOX: PUBLISH? */}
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
                  Опубликовать сразу на сайте (снять галочку, если это пока
                  черновик)
                </label>
              </div>

              {/* SAVE NEW COURSE BUTTON */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium cursor-pointer shadow-md mt-2"
              >
                {isSubmitting ? (
                  <Loader2Icon className="w-4 h-4 animate-spin" />
                ) : (
                  "Сохранить и создать курс"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
