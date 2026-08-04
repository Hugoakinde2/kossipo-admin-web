import { z } from "zod";

export const loginSchema = z.object({
  name: z.string().min(1, "Le nom d'utilisateur est requis"),
  pin: z.string().min(4, "Le code doit contenir au moins 4 caractères"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
