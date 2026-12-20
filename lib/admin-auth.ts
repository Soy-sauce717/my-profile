import { createHmac, timingSafeEqual } from "node:crypto";
export const runtime = "nodejs";
export function verifyAdminSession(
  token: string | undefined
): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expiresText, signature] = parts;
  if (!/^\d+$/.test(expiresText)) return false;
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;
  const expiresAt = Number(expiresText);
  const now = Math.floor(Date.now() / 1000);
  if (
	!Number.isSafeInteger(expiresAt) ||
	expiresAt <= now ||
	expiresAt > now + 86400
  ) {
	return false;
  }
  const expected = createHmac("sha256", secret)
	.update(expiresText)
	.digest();
  const actual = Buffer.from(signature, "hex");
  return timingSafeEqual(actual, expected);
}

