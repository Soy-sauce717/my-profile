import { NextRequest, NextResponse } from "next/server";
import { deleteAdminSession } from "@/lib/admin-session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// ========================================
// ログアウト処理
// ========================================
export async function POST(request: NextRequest) {
  // 別サイトからのリクエストを拒否
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
	return NextResponse.json(
  	{ error: "許可されていないリクエストです" },
  	{ status: 403 }
	);
  }
  const token =
	request.cookies.get("admin_session")?.value;
  try {
	// Supabaseからセッションを削除
	await deleteAdminSession(token);
	const response = NextResponse.json({
  	success: true,
  	message: "ログアウトしました",
	});
	// ブラウザのCookieも削除
	response.cookies.set("admin_session", "", {
  	httpOnly: true,
  	secure: process.env.NODE_ENV === "production",
  	sameSite: "strict",
  	path: "/",
  	maxAge: 0,
	});
	return response;
  } catch (error) {
	console.error("ログアウト処理エラー", error);
	return NextResponse.json(
  	{ error: "ログアウトに失敗しました" },
  	{ status: 500 }
	);
  }
}

