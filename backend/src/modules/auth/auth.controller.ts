import type { Request, Response } from "express";
import * as authService from "./auth.service.js";
import { toPublicUser } from "../users/user.serializer.js";

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  res.json({ success: true, data: result });
}

export async function me(req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: toPublicUser(req.user!) });
}
