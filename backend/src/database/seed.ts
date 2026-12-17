import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDatabase } from "./connection";
import { User } from "../modules/users/user.model";

async function seed() {
  await connectDatabase();
  await User.init();

  const email = "admin@tesbinn.com";
  const existing = await User.findOne({ email });

  if (existing) {
    console.log("Super Admin already exists");
  } else {
    await User.create({
      name: "Super Admin",
      email,
      passwordHash: await bcrypt.hash("Admin@12345", 12),
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    });
    console.log("Super Admin created: admin@tesbinn.com / Admin@12345");
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
