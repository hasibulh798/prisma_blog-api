import { prisma } from "../lib/prisma";
import { UserRole } from "../middleware/auth";

async function seedAdmin() {
  try {
    const adminData = {
      name: "Admin User",
      email: "admin@example.com",
      password: "securepassword",
      role: UserRole.ADMIN,
    };

    // check if admin user already exists
    const existingAdmin = await prisma.user.findUnique({
      where: {
        email: adminData.email,
      },
    });

    if (existingAdmin) {
      throw new Error("Admin already exists!");
    }

    const signUpAdmin = await fetch(
      "http://localhost:5000/api/auth/sign-up/email",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adminData),
      }
    );
    console.log(signUpAdmin);
  } catch (err) {
    console.error("Error seeding admin:", err);
  }
}
seedAdmin();
