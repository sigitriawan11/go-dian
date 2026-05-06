import { z } from "zod";

export const createOrderSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  vendorId: z.string().min(1, "Vendor is required"),
  items: z.string().optional(),
  notes: z.string().optional(),
});

export const updateOrderSchema = z.object({
  price: z.coerce.number().positive("Price must be positive").optional(),
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).optional(),
  items: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
