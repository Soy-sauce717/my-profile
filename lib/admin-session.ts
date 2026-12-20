import "server-only";
import {
  randomBytes,
  createHash,
} from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
const SESSION_DURATION = 60 * 60 * 24;
// ========================================
// トークンのハッシュ化
// ========================================
function hashToken(token: string): string {
  return createHash("sha256")
	.update(token)
	.digest("hex");
}
// ========================================
// セッション発行
// ========================================
export async function createAdminSession(): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(
	Date.now() + SESSION_DURATION * 1000
  ).toISOString();
  const { error } = await supabaseAdmin
	.from("admin_sessions")
	.insert({
  	token_hash: hashToken(token),
  	expires_at: expiresAt,
	});
  if (error) {
	console.error("セッション発行エラー", error);
	throw error;
  }
  return token;
}
// ========================================
// セッション検証
// ========================================
export async function verifyAdminSessionDb(
  token: string | undefined
): Promise<boolean> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
	return false;
  }
  const { data, error } = await supabaseAdmin
	.from("admin_sessions")
	.select("expires_at")
	.eq("token_hash", hashToken(token))
	.maybeSingle();
  if (error) {
	console.error("セッション検証エラー", error);
	return false;
  }
  if (!data) return false;
  return new Date(data.expires_at).getTime() > Date.now();
}
// ========================================
// セッション削除
// ========================================
export async function deleteAdminSession(
  token: string | undefined
): Promise<void> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
	return;
  }
  const { error } = await supabaseAdmin
	.from("admin_sessions")
	.delete()
	.eq("token_hash", hashToken(token));
  if (error) {
	console.error("セッション削除エラー", error);
	throw error;
  }
}

