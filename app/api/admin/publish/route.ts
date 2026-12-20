import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSessionDb } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PROFILE_SLUG = "main";
export async function POST(request: NextRequest) {
  // 管理者認証
  const token = request.cookies.get("admin_session")?.value;
  if (!(await verifyAdminSessionDb(token))) {
	return NextResponse.json(
  	{ error: "認証が必要です" },
  	{ status: 401 }
	);
  }
  // 別サイトからのリクエストを拒否
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
	return NextResponse.json(
  	{ error: "許可されていないリクエストです" },
  	{ status: 403 }
	);
  }
  try {
	// 保存済みの下書きを取得
	const { data, error: readError } =
  	await supabaseAdmin
    	.from("profiles")
    	.select("id, draft_data")
    	.eq("slug", PROFILE_SLUG)
    	.maybeSingle();
	if (readError) {
  	throw readError;
	}
	if (!data) {
  	return NextResponse.json(
    	{ error: "下書きがありません" },
    	{ status: 404 }
  	);
	}
	const draft = data.draft_data;
	// 空の下書きは公開しない
	if (
  	!draft ||
  	typeof draft !== "object" ||
  	Array.isArray(draft) ||
  	typeof draft.name !== "string" ||
  	!Array.isArray(draft.links)
	) {
  	return NextResponse.json(
    	{ error: "公開できる下書きがありません" },
    	{ status: 400 }
  	);
	}
	// 公開データを更新
	const { error: updateError } =
  	await supabaseAdmin
    	.from("profiles")
    	.update({
      	published_data: draft,
      	updated_at: new Date().toISOString(),
    	})
    	.eq("id", data.id);
	if (updateError) {
  	throw updateError;
	}
	return NextResponse.json({
  	success: true,
  	message: "プロフィールを公開しました",
	});
  } catch (error) {
	console.error("公開処理エラー", error);
	return NextResponse.json(
  	{ error: "公開に失敗しました" },
  	{ status: 500 }
	);
  }
}

