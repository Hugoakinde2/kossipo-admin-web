import { z } from "zod";

export const productSchema = z
  .object({
    categoryId: z.coerce.number({ invalid_type_error: "Choisis une catégorie" }).int().positive(),
    name: z.string().min(1, "Le nom est requis").max(120),
    barcode: z.string().max(64).optional().or(z.literal("")),
    priceMode: z.enum(["fixed", "manual"]),
    basePrice: z.coerce.number().min(0).optional(),
    vipFixedPrice: z.coerce.number().min(0).optional(),
    costPrice: z.coerce.number().min(0).optional(),
    trackStock: z.boolean().optional(),
  })
  .refine((data) => data.priceMode !== "fixed" || (data.basePrice ?? 0) >= 0, {
    message: "Un prix de base est requis pour un article à prix fixe",
    path: ["basePrice"],
  });

export type ProductFormValues = z.infer<typeof productSchema>;
