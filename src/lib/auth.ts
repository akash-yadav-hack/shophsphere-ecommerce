import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url }) => {
      const apiKey = process.env.RESEND_API_KEY;
      if (apiKey) {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM ?? "ShopSphere <onboarding@resend.dev>",
            to: [user.email],
            subject: "Reset your ShopSphere password",
            html: `<p>Hello,</p><p>Use the link below to reset your ShopSphere password. It expires in 30 minutes.</p><p><a href="${url}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
          }),
        });
        if (!response.ok) {
          console.error("ShopSphere: failed to send password reset email", await response.text());
        }
        return;
      }

      if (process.env.NODE_ENV !== "production") {
        console.info(`ShopSphere password reset link for ${user.email}: ${url}`);
      }
    },
  },
  plugins: [nextCookies()],
});
