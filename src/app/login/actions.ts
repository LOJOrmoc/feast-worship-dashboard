"use server";

import { redirect } from "next/navigation";
import { login } from "@/lib/auth";

export interface LoginState {
  error?: string;
}

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const user = await login(email, password);
  if (!user) {
    return { error: "Incorrect email or password." };
  }

  redirect(user.role === "ADMIN" ? "/admin" : "/");
}
