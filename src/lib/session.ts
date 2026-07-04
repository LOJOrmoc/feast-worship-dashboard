import type { SessionOptions } from "iron-session";

export interface SessionData {
  userId?: string;
  role?: "ADMIN" | "MINISTER";
  name?: string;
}

export const sessionOptions: SessionOptions = {
  cookieName: "feast_dashboard_session",
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
};
