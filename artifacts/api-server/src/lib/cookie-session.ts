import crypto from "crypto";

const SESSION_SECRET = process.env.SESSION_SECRET || "";

export function sign(value: string): string {
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
  return `${value}.${sig}`;
}

export function unsign(signed: string): string | null {
  const idx = signed.lastIndexOf(".");
  if (idx === -1) return null;
  const value = signed.substring(0, idx);
  const sig = signed.substring(idx + 1);
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
  if (sig !== expected) return null;
  return value;
}

export function setSessionCookie(res: { cookie: Function }, adminId: number): void {
  const value = sign(String(adminId));
  res.cookie("admin_session", value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res: { clearCookie: Function }): void {
  res.clearCookie("admin_session", { path: "/" });
}
