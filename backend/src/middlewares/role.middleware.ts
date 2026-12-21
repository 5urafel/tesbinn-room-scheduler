import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";
import type { Role } from "../modules/users/user.model.js";

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Authentication required", "UNAUTHENTICATED");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        403,
        "You do not have permission to perform this action",
        "FORBIDDEN",
      );
    }

    next();
  };
}
