import { z } from "zod";

//REGISTER SCHEMA
export const RegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Имя должно содержать минимум 2 буквы" })
    .max(50, { message: "Слишком длинное имя" }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Введите корректный email (например, name@mail.com)" })
    .max(100, { message: "Email слишком длинный" }),
  password: z
    .string()
    .min(6, { message: "Пароль должен быть не менее 6 символов" })
    .max(72, { message: "Пароль слишком длинный" }),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

//LOGIN SCHEMA
export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Введите корректный email" })
    .max(100, { message: "Email слишком длинный" }),
  password: z
    .string()
    .min(1, { message: "Введите пароль" })
    .max(72, { message: "Пароль слишком длинный" }),
});

export type LoginInput = z.infer<typeof LoginSchema>;

//NEW COURSE FORM SCHEMA
export const CourseCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: "Название должно быть не менее 3 символов" })
    .max(100, { message: "Слишком длинное название" }),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { message: "Слаг должен быть не менее 3 символов" })
    .max(50, { message: "Слишком длинный слаг" })
    .regex(/^[a-z0-9-]+$/, {
      message:
        "Слаг может содержать только маленькие латинские буквы, цифры и дефис (например: zdorovaya-spina)",
    }),
  description: z
    .string()
    .trim()
    .min(10, { message: "Описание должно содержать минимум 10 символов" }),
  price: z.number().min(0, { message: "Цена не может быть отрицательной" }),
  imageUrl: z.string().trim().optional(),
  isPublished: z.boolean(),
});

export type CourseInput = z.infer<typeof CourseCreateSchema>;

//NEW LESSON FOR COURSE SCHEMA
export const LessonSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { message: "Название урока должно быть не менее 2 символов" }),
  description: z.string().trim().optional(),
  videoUrl: z.string().trim().url({
    message: "Введите корректную ссылку на видео (например: https://...)",
  }),
  isFree: z.boolean(),
});

export type LessonInput = z.infer<typeof LessonSchema>;
