import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import LoginForm from "../LoginForm";
import AdminEditor from "../AdminEditor";
import LogoutButton from "../LogoutButton";
import { verifyAdminSessionDb } from "@/lib/admin-session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// ========================================
// 管理者URLの確認
// ========================================
function verifySecretPath(
  actual: string,
  expected: string
): boolean {
  const key = process.env.ADMIN_SESSION_SECRET;
  if (!key) return false;
  const hash = (value: string) =>
	createHmac("sha256", key)
  	.update(value)
  	.digest();
  return timingSafeEqual(
	hash(actual),
	hash(expected)
  );
}
// ========================================
// 管理者ページ
// ========================================
export default async function SecretAdminPage({
  params,
}: {
  params: Promise<{ secret: string }>;
}) {
  const { secret } = await params;
  const expectedPath = process.env.ADMIN_SECRET_PATH;
  // 管理者URLが違えば404
  if (
	!expectedPath ||
	!verifySecretPath(secret, expectedPath)
  ) {
	notFound();
  }
  const cookieStore = await cookies();
  const sessionToken =
	cookieStore.get("admin_session")?.value;
  // Supabaseでセッションを検証
  const authenticated =
	await verifyAdminSessionDb(sessionToken);
  if (!authenticated) {
	return <LoginForm secretPath={secret} />;
  }
  return (
	<div>
  	<div className="flex justify-end bg-gray-100 px-5 py-4">
    	<LogoutButton />
  	</div>
  	<AdminEditor />
	</div>
  );
}

