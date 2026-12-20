import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { verifyAdminSessionDb } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const BUCKET = "profile-images";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_WIDTH = 4000;
const MAX_HEIGHT = 4000;
const MAX_PIXELS = 16_000_000;
type ImageFolder =
  | "standing"
  | "sd"
  | "icons"
  | "background";
const allowedFolders: ImageFolder[] = [
  "standing",
  "sd",
  "icons",
  "background",
];
const allowedFormats = [
  "png",
  "jpeg",
  "webp",
];
// ========================================
// 画像アップロード
// ========================================
export async function POST(request: NextRequest) {
  // 管理者認証
  const token =
	request.cookies.get("admin_session")?.value;
  if (!(await verifyAdminSessionDb(token))) {
	return NextResponse.json(
  	{ error: "認証が必要です" },
  	{ status: 401 }
	);
  }
  // Originチェック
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
  	!allowedFolders.includes(folder as ImageFolder)
	) {
  	return NextResponse.json(
    	{ error: "保存先が正しくありません" },
    	{ status: 400 }
  	);
	}
	// ファイル容量確認
	if (
  	file.size === 0 ||
  	file.size > MAX_FILE_SIZE
	) {
  	return NextResponse.json(
    	{ error: "画像は10MB以下にしてください" },
    	{ status: 400 }
  	);
	}
	// ファイルをBufferに変換
	const inputBuffer = Buffer.from(
  	await file.arrayBuffer()
	);
	// ========================================
	// 画像の実データを確認
	// ========================================
	let metadata;
	try {
  	metadata = await sharp(inputBuffer, {
    	limitInputPixels: MAX_PIXELS,
    	animated: false,
  	}).metadata();
	} catch {
  	return NextResponse.json(
    	{ error: "画像ファイルを読み込めません" },
    	{ status: 400 }
  	);
	}
	if (
  	!metadata.format ||
  	!allowedFormats.includes(metadata.format)
	) {
  	return NextResponse.json(
    	{ error: "PNG・JPEG・WebPのみ対応しています" },
    	{ status: 400 }
  	);
	}
	if (
  	!metadata.width ||
  	!metadata.height ||
  	metadata.width > MAX_WIDTH ||
  	metadata.height > MAX_HEIGHT ||
  	metadata.width * metadata.height > MAX_PIXELS
	) {
  	return NextResponse.json(
    	{ error: "画像サイズは最大4000×4000pxです" },
    	{ status: 400 }
  	);
	}
	// ========================================
	// 画像を再エンコード
	// ========================================
	let outputBuffer: Buffer;
	let extension: string;
	let contentType: string;
	try {
  	const image = sharp(inputBuffer, {
    	limitInputPixels: MAX_PIXELS,
    	animated: false,
  	}).rotate();
  	if (metadata.format === "png") {
    	outputBuffer = await image
      	.png()
      	.toBuffer();
    	extension = "png";
    	contentType = "image/png";
  	} else if (metadata.format === "jpeg") {
    	outputBuffer = await image
      	.jpeg({ quality: 90 })
      	.toBuffer();
    	extension = "jpg";
    	contentType = "image/jpeg";
  	} else {
    	outputBuffer = await image
      	.webp({ quality: 90 })
      	.toBuffer();
    	extension = "webp";
    	contentType = "image/webp";
  	}
	} catch {
  	return NextResponse.json(
    	{ error: "画像の変換に失敗しました" },
    	{ status: 400 }
  	);
	}
	// 再エンコード後の容量確認
	if (outputBuffer.length > MAX_FILE_SIZE) {
  	return NextResponse.json(
    	{ error: "変換後の画像が10MBを超えました" },
    	{ status: 400 }
  	);
	}
	// ========================================
	// Supabase Storageへ保存
	// ========================================
	const fileName =
  	`folder/{randomUUID()}.${extension}`;
	const { error } = await supabaseAdmin.storage
  	.from(BUCKET)
  	.upload(fileName, outputBuffer, {
    	contentType,
    	upsert: false,
  	});
	if (error) {
  	console.error("画像保存エラー", error);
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
	console.error("アップロードエラー", error);
	return NextResponse.json(
  	{ error: "アップロードに失敗しました" },
  	{ status: 500 }
	);
  }
}

