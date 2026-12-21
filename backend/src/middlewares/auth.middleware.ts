import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { User } from "../modules/users/user.model.js";
import type { UserDocument } from "../modules/users/user.model.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    throw new AppError(401, "Authentication required", "UNAUTHENTICATED");
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.jwtAccessSecret);
  } catch {
    throw new AppError(401, "Invalid or expired token", "INVALID_TOKEN");
  }

  if (typeof payload === "string" || !payload.sub) {
    throw new AppError(401, "Invalid or expired token", "INVALID_TOKEN");
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status !== "ACTIVE") {
    throw new AppError(401, "Account is not available", "ACCOUNT_UNAVAILABLE");
  }

  req.user = user;
  next();
}
