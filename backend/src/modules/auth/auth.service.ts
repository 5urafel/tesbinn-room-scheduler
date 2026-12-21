import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";
import { User } from "../users/user.model.js";
import { toPublicUser } from "../users/user.serializer.js";
import type { LoginInput } from "./auth.validation.js";

const INVALID_CREDENTIALS = new AppError(
  401,
  "Invalid email or password",
  "INVALID_CREDENTIALS",
);

export async function login({ email, password }: LoginInput) {
  const user = await User.findOne({ email });

  if (!user) throw INVALID_CREDENTIALS;

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) throw INVALID_CREDENTIALS;

  if (user.status !== "ACTIVE") {
    throw new AppError(403, "This account is deactivated", "ACCOUNT_INACTIVE");
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn } as SignOptions,
  );

  return { token, user: toPublicUser(user) };
}
