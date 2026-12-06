import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { connectDB } from "./mongodb";
import Admin from "@/models/Admin";

const authConfig = {
  providers: [
    Credentials({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email = credentials?.email?.toString().trim().toLowerCase();
        const password = credentials?.password?.toString();

        if (!email || !password) {
          throw new Error("Email and password are required.");
        }

        await connectDB();

        const admin = await Admin.findOne({ email }).select("+password");

        if (!admin) {
          throw new Error("Invalid email or password.");
        }

        if (!admin.isActive) {
          throw new Error("Your account has been disabled.");
        }

        const passwordMatch = await bcrypt.compare(password, admin.password);

        if (!passwordMatch) {
          throw new Error("Invalid email or password.");
        }

        admin.lastLogin = new Date();
        await admin.save();

        return {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: admin.role,
          image: admin.profileImage || null,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/admin/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;

        const authUser = user as typeof user & {
          role: string;
        };

        token.role = authUser.role;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }

      return session;
    },

    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;

      const isLoggedIn = !!auth?.user;

      // Allow login page without authentication
      if (pathname === "/admin/login") {
        return true;
      }

      // Protect all other admin routes
      if (pathname.startsWith("/admin")) {
        return isLoggedIn;
      }

      return true;
    },
  },

  trustHost: true,

  secret: process.env.AUTH_SECRET,
} satisfies NextAuthConfig;

export default authConfig;
