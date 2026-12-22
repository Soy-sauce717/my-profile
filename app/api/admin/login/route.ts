import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  isLoginBlocked,
  recordLoginFailure,
  clearLoginFailures,
} from "@/lib/login-rate-limit";
import { createAdminSession } from "@/lib/admin-session";
export const runtime = "nodejs";
const SESSION_DURATION = 60 * 60 * 24;
// ========================================
// 管理者URLの照合
// ========================================
function secureCompare(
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
// IPアドレス取得
// ========================================
function getClientIp(request: NextRequest): string {
  // Vercelが設定するIPヘッダーを使用
  const forwarded = request.headers.get("x-forwarded-for");

  if (process.env.VERCEL === "1" && forwarded) {
    return forwarded.trim();
  }

  // ローカル開発環境では共通の識別子を使用
  return "local-development";
}

 

// ========================================
// ログイン処理
// ========================================
export async function POST(request: NextRequest) {
  try {
    // ========================================
    // Originチェック
    // ========================================
    const origin = request.headers.get("origin");

    if (origin !== request.nextUrl.origin) {
      return NextResponse.json(
        {
          error: "許可されていないリクエストです",
        },
        { status: 403 }
      );
    }

    const expectedPath = process.env.ADMIN_SECRET_PATH;

	const passwordHash = process.env.ADMIN_PASSWORD_HASH;
	const sessionSecret = process.env.ADMIN_SESSION_SECRET;
	if (!expectedPath || !passwordHash || !sessionSecret) {
  	return NextResponse.json(
    	{ error: "サーバー設定エラー" },
    	{ status: 500 }
  	);
	}
	const ip = getClientIp(request);
	// ログイン試行回数制限
	if (await isLoginBlocked(ip)) {
  	return NextResponse.json(
    	{
      	error:
        	"ログイン試行回数が上限に達しました。しばらく時間をおいてください。",
    	},
    	{ status: 429 }
  	);
	}
	const body = await request.json();
	const { secretPath, password } = body;
	if (
  	typeof secretPath !== "string" ||
  	typeof password !== "string" ||
  	password.length > 1024
	) {
  	return NextResponse.json(
    	{ error: "認証に失敗しました" },
    	{ status: 401 }
  	);
	}
	const validPath = secureCompare(
  	secretPath,
  	expectedPath
	);
	const validPassword = await bcrypt.compare(
  	password,
  	passwordHash
	);
	if (!validPath || !validPassword) {
  	await recordLoginFailure(ip);
  	return NextResponse.json(
    	{ error: "認証に失敗しました" },
    	{ status: 401 }
  	);
	}
	// 正常ログイン時は失敗履歴を削除
	await clearLoginFailures(ip);
	// Supabaseにセッションを作成
	const token = await createAdminSession();
	const response = NextResponse.json({
  	success: true,
	});
	// セッショントークンをCookieに保存
	response.cookies.set("admin_session", token, {
  	httpOnly: true,
  	secure: process.env.NODE_ENV === "production",
  	sameSite: "strict",
  	path: "/",
  	maxAge: SESSION_DURATION,
	});
	return response;
  } catch (error) {
	console.error("ログイン処理エラー", error);
	return NextResponse.json(
  	{ error: "ログイン処理に失敗しました" },
  	{ status: 500 }
	);
  }
}

