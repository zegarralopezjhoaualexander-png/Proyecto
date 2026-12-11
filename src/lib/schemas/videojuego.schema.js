const { z } = require("zod");

const videojuegoSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  fecha: z.coerce.date({ error: "La fecha no es válida" }),
  categoriaId: z.coerce
    .number({ error: "categoriaId debe ser un número" })
    .int("categoriaId debe ser un entero")
    .positive("categoriaId debe ser mayor que cero")
    .nullable()
    .optional(),
});

const videojuegoUpdateSchema = videojuegoSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Envía al menos un campo para actualizar",
  });

module.exports = { videojuegoSchema, videojuegoUpdateSchema };
