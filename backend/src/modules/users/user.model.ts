import {
  Schema,
  model,
  InferSchemaType,
  HydratedDocument,
  Types,
} from "mongoose";

export const ROLES = [
  "SUPER_ADMIN",
  "COORDINATOR",
  "INSTRUCTOR",
  "STUDENT",
] as const;
export const USER_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type Role = (typeof ROLES)[number];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, trim: true },
    role: { type: String, enum: ROLES, required: true },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "ACTIVE",
      required: true,
    },
    profileImage: { type: String },
    createdBy: { type: Types.ObjectId, ref: "User" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ status: 1, createdAt: -1 });
userSchema.index({ createdBy: 1 });

export type UserDoc = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserDoc>;
export const User = model("User", userSchema);
