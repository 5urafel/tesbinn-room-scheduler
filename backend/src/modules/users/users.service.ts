import bcrypt from "bcryptjs";
import { AppError } from "../../utils/AppError.js";
import { User } from "./user.model.js";
import type { Role, UserDocument } from "./user.model.js";
import type { CreateUserInput, ListUsersQuery } from "./users.validation.js";

// Who may create which role
const CREATABLE_ROLES: Record<Role, Role[]> = {
  SUPER_ADMIN: ["COORDINATOR"],
  COORDINATOR: ["INSTRUCTOR", "STUDENT"],
  INSTRUCTOR: [],
  STUDENT: [],
};

// Which roles each actor may see in lists
const VISIBLE_ROLES: Record<Role, Role[]> = {
  SUPER_ADMIN: ["SUPER_ADMIN", "COORDINATOR", "INSTRUCTOR", "STUDENT"],
  COORDINATOR: ["INSTRUCTOR", "STUDENT"],
  INSTRUCTOR: [],
  STUDENT: [],
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function createUser(actor: UserDocument, input: CreateUserInput) {
  const actorRole = actor.role;

  if (!CREATABLE_ROLES[actorRole].includes(input.role)) {
    throw new AppError(
      403,
      `You are not allowed to create ${input.role} accounts`,
      "FORBIDDEN_ROLE",
    );
  }

  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError(409, "Email is already in use", "EMAIL_TAKEN");
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    phone: input.phone,
    role: input.role,
    status: "ACTIVE",
    passwordHash: await bcrypt.hash(input.password, 12),
    createdBy: actor._id,
  });

  return user;
}

export async function listUsers(actor: UserDocument, query: ListUsersQuery) {
  const visible = VISIBLE_ROLES[actor.role];

  if (query.role && !visible.includes(query.role)) {
    throw new AppError(403, "You cannot view this role", "FORBIDDEN_ROLE");
  }

  const filter: Record<string, unknown> = {
    role: query.role ?? { $in: visible },
  };
  if (query.status) filter.status = query.status;
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    User.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getUserById(actor: UserDocument, id: string) {
  const user = await User.findById(id);
  const visible = VISIBLE_ROLES[actor.role];

  // 404 so we do not reveal that the account exists
  if (!user || !visible.includes(user.role)) {
    throw new AppError(404, "User not found", "NOT_FOUND");
  }
  return user;
}
