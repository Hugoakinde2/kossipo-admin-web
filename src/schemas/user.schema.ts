import { z } from "zod";

export const userSchema = z.object({
  name: z.string().min(1, "Le nom est requis").max(80),
  roleCode: z.enum(["admin", "gerant", "caissier", "serveur", "cuisine", "bar"]),
  pin: z.string().min(4, "Le code doit contenir au moins 4 caractères").max(32),
});

export type UserFormValues = z.infer<typeof userSchema>;
