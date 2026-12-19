import { UserDocument } from "./user.model";

export function toPublicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    profileImage: user.profileImage,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}
