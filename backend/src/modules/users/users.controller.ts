import type { Request, Response } from "express";
import * as usersService from "./users.service.js";
import { toPublicUser } from "./user.serializer.js";
import type { ListUsersQuery } from "./users.validation.js";

export async function createUser(req: Request, res: Response): Promise<void> {
  const user = await usersService.createUser(req.user!, req.body);
  res.status(201).json({ success: true, data: toPublicUser(user) });
}

export async function listUsers(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as ListUsersQuery;
  const { items, pagination } = await usersService.listUsers(req.user!, query);
  res.json({
    success: true,
    data: items.map(toPublicUser),
    pagination,
  });
}

export async function getUser(req: Request, res: Response): Promise<void> {
  const user = await usersService.getUserById(req.user!, String(req.params.id));
  res.json({ success: true, data: toPublicUser(user) });
}
