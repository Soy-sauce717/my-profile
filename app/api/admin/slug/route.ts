import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSessionDb } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PROFILE_SLUG = "main";
const RESERVED_SLUGS = [
  "admin",
  "api",
  "edit",
  "login",
  "logout",
  "test-db",
  "favicon.ico",
];
// ========================================
// 管理者認証
// ========================================
async function isAuthenticated(
  request: NextRequest
): Promise<boolean> {
  const token =
    request.cookies.get("admin_session")?.value;
 
  return await verifyAdminSessionDb(token);
}

// ========================================
// 公開URL取得
// ========================================
export async function GET(request: NextRequest) {
  if (!(await isAuthenticated(request))) {
	return NextResponse.json(
  	{ error: "認証が必要です" },
  	{ status: 401 }
	);
  }
  const { data, error } = await supabaseAdmin
	.from("profiles")
	.select("public_slug")
	.eq("slug", PROFILE_SLUG)
	.maybeSingle();
  if (error) {
	return NextResponse.json(
  	{ error: "取得に失敗しました" },
  	{ status: 500 }
	);
  }
  return NextResponse.json({
	slug: data?.public_slug ?? "",
  });
}
// ========================================
// 公開URL保存
// ========================================
export async function POST(request: NextRequest) {
  if (!(await isAuthenticated(request))) {
	return NextResponse.json(
  	{ error: "認証が必要です" },
  	{ status: 401 }
	);
  }
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
	return NextResponse.json(
  	{ error: "許可されていないリクエストです" },
  	{ status: 403 }
	);
  }
  try {
	const body = await request.json();
	const slug = body.slug;
	if (
  	typeof slug !== "string" ||
  	!/^[a-z0-9-]{3,30}$/.test(slug) ||
  	slug.startsWith("-") ||
  	slug.endsWith("-") ||
  	RESERVED_SLUGS.includes(slug)
	) {
  	return NextResponse.json(
    	{
      	error:
        	"3〜30文字の英小文字・数字・ハイフンで入力してください",
    	},
    	{ status: 400 }
  	);
	}
	// 他のプロフィールと重複していないか確認
	const { data: duplicate, error: duplicateError } =
  	await supabaseAdmin
    	.from("profiles")
    	.select("id")
    	.eq("public_slug", slug)
    	.neq("slug", PROFILE_SLUG)
    	.maybeSingle();
	if (duplicateError) throw duplicateError;
	if (duplicate) {
  	return NextResponse.json(
    	{ error: "このURLは既に使用されています" },
    	{ status: 409 }
  	);
	}
	// 自分のプロフィールを更新
	const { data, error } = await supabaseAdmin
  	.from("profiles")
  	.update({
    	public_slug: slug,
    	updated_at: new Date().toISOString(),
  	})
  	.eq("slug", PROFILE_SLUG)
  	.select("public_slug")
  	.single();
	if (error) throw error;
	return NextResponse.json({
  	success: true,
  	slug: data.public_slug,
	});
  } catch (error) {
	console.error("公開URL設定エラー", error);
	return NextResponse.json(
  	{ error: "URLの設定に失敗しました" },
  	{ status: 500 }
	);
  }
}

