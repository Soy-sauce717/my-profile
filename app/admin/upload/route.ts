import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { verifyAdminSession } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const BUCKET = "profile-images";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const allowedTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const allowedFolders = [
  "standing",
  "sd",
  "icons",
  "background",
];

// ========================================
// 画像アップロード
// ========================================
export async function POST(request: NextRequest) {
  // 管理者認証
  const token =
	request.cookies.get("admin_session")?.value;
  if (!verifyAdminSession(token)) {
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
	const formData = await request.formData();
	const file = formData.get("file");
	const folder = formData.get("folder");
	if (!(file instanceof File)) {
  	return NextResponse.json(
    	{ error: "画像ファイルがありません" },
    	{ status: 400 }
  	);
	}
	if (
  	typeof folder !== "string" ||
  	!allowedFolders.includes(folder)
	) {
  	return NextResponse.json(
    	{ error: "保存先が正しくありません" },
    	{ status: 400 }
  	);
	}
	if (!allowedTypes[file.type]) {
  	return NextResponse.json(
    	{ error: "PNG・JPEG・WebPのみ対応しています" },
    	{ status: 400 }
  	);
	}
	if (
  	file.size === 0 ||
  	file.size > MAX_FILE_SIZE
	) {
  	return NextResponse.json(
    	{ error: "画像は10MB以下にしてください" },
    	{ status: 400 }
  	);
	}
	const extension = allowedTypes[file.type];
	const fileName =
  	`folder/{randomUUID()}.${extension}`;
	const arrayBuffer = await file.arrayBuffer();
	const { error } = await supabaseAdmin.storage
  	.from(BUCKET)
  	.upload(
    	fileName,
    	arrayBuffer,
    	{
      	contentType: file.type,
      	upsert: false,
    	}
  	);
	if (error) {
  	console.error("画像アップロードエラー", error);
  	return NextResponse.json(
    	{ error: "画像の保存に失敗しました" },
    	{ status: 500 }
  	);
	}
	const { data } = supabaseAdmin.storage
  	.from(BUCKET)
  	.getPublicUrl(fileName);
	return NextResponse.json({
  	success: true,
  	url: data.publicUrl,
  	path: fileName,
	});
  } catch (error) {
	console.error("アップロード処理エラー", error);
	return NextResponse.json(
  	{ error: "アップロードに失敗しました" },
  	{ status: 500 }
	);
  }
}

