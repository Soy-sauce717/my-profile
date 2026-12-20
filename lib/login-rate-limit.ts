import "server-only";
import { createHmac } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;
// ========================================
// IPアドレスのハッシュ化
// ========================================
function hashIp(ip: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
	throw new Error("ADMIN_SESSION_SECRETが未設定です");
  }
  return createHmac("sha256", secret)
	.update(ip)
	.digest("hex");
}
// ========================================
// 失敗回数の確認
// ========================================
export async function isLoginBlocked(
  ip: string
): Promise<boolean> {
  const ipHash = hashIp(ip);
  const since = new Date(
	Date.now() - WINDOW_MINUTES * 60 * 1000
  ).toISOString();
  const { count, error } = await supabaseAdmin
	.from("admin_login_attempts")
	.select("id", {
  	count: "exact",
  	head: true,
	})
	.eq("ip_hash", ipHash)
	.gte("attempted_at", since);
  if (error) {
	console.error("試行回数確認エラー", error);
	throw error;
  }
  return (count ?? 0) >= MAX_ATTEMPTS;
}
// ========================================
// 失敗履歴の記録
// ========================================
export async function recordLoginFailure(
  ip: string
): Promise<void> {
  const ipHash = hashIp(ip);
  const { error } = await supabaseAdmin
	.from("admin_login_attempts")
	.insert({
  	ip_hash: ipHash,
	});
  if (error) {
	console.error("ログイン失敗記録エラー", error);
	throw error;
  }
}
// ========================================
// ログイン成功時に履歴削除
// ========================================
export async function clearLoginFailures(
  ip: string
): Promise<void> {
  const ipHash = hashIp(ip);
  const { error } = await supabaseAdmin
	.from("admin_login_attempts")
	.delete()
	.eq("ip_hash", ipHash);
  if (error) {
	console.error("ログイン履歴削除エラー", error);
	throw error;
  }
}

