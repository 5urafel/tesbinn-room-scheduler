import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().trim().optional(),
  role: z.enum(["COORDINATOR", "INSTRUCTOR", "STUDENT"]),
});

export const listUsersQuerySchema = z.object({
  role: z
    .enum(["SUPER_ADMIN", "COORDINATOR", "INSTRUCTOR", "STUDENT"])
    .optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
