import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

console.log("MONGODB_URI =", process.env.MONGODB_URI);

import bcrypt from "bcryptjs";

import { connectDB } from "../src/lib/mongodb";
import Admin, { AdminRole } from "../src/models/Admin";

async function createAdmin() {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env.local",
      );
    }

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("⚠️ Admin already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: AdminRole.SUPER_ADMIN,
      isActive: true,
      emailVerified: true,
    });

    console.log("✅ Admin created successfully!");
    console.log(`Name : ${name}`);
    console.log(`Email: ${email}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Failed to create admin");
    console.error(error);
    process.exit(1);
  }
}

createAdmin();
