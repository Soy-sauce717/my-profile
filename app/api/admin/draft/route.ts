import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSessionDb } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { ProfileDesign } from "@/lib/profile-design";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PROFILE_SLUG = "main";
const MAX_BODY_SIZE = 100000;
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
// URL確認
// ========================================
function isValidImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length > 2000) return false;
  if (value.startsWith("/images/")) {
	return true;
  }
  try {
	const url = new URL(value);
	return url.protocol === "https:";
  } catch {
	return false;
  }
}
// ========================================
// 保存データの形式確認
// ========================================
type ProfileLink = {
  id: string;
  title: string;
  comment: string;
  icon: string;
  iconImage?: string;
  url: string;
};
type ProfileData = {
  name: string;
  description: string;
  links: ProfileLink[];
  standingImages: string[];
  sdImages: string[];
  design: ProfileDesign;
};

// ========================================
// デザイン設定の検証
// ========================================

function isValidDesign(value: unknown): value is ProfileDesign {
  if (!value || typeof value !== "object") {
    return false;
  }

  const design = value as Record<string, unknown>;

  const colorFields = [
    "pageBackgroundColor",
    "nameColor",
    "descriptionColor",
    "profileBackgroundColor",
    "linksBackgroundColor",
    "linkTextColor",
    "standingBackgroundColor",
    "sdBackgroundColor",
    "shareButtonColor",
    "shareButtonTextColor",
  ];

  const numberFields: Record<string, [number, number]> = {
    nameFontSize: [16, 64],
    descriptionFontSize: [12, 32],
    profileOpacity: [0, 100],
    linksOpacity: [0, 100],
    linkFontSize: [12, 32],
    standingOpacity: [0, 100],
    sdOpacity: [0, 100],
    borderRadius: [0, 40],
  };

  // 色の確認
  for (const field of colorFields) {
    const value = design[field];

    if (
      typeof value !== "string" ||
      !/^#[0-9a-fA-F]{6}$/.test(value)
    ) {
      return false;
    }
  }

  // 数値の確認
  for (const [field, [min, max]] of Object.entries(numberFields)) {
    const value = design[field];

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < min ||
      value > max
    ) {
      return false;
    }
  }

  // 背景画像URLの確認
  if (
    typeof design.pageBackgroundImage !== "string" ||
    (
      design.pageBackgroundImage !== "" &&
      !isValidImageUrl(design.pageBackgroundImage)
    )
  ) {
    return false;
  }

  return true;
}

function isProfileData(data: unknown): data is ProfileData {
  if (!data || typeof data !== "object") {
	return false;
  }
  const profile = data as Record<string, unknown>;
  if (
	typeof profile.name !== "string" ||
	profile.name.length > 200 ||
	typeof profile.description !== "string" ||
	profile.description.length > 10000 ||
	!Array.isArray(profile.links) ||
	profile.links.length > 100 ||
	!Array.isArray(profile.standingImages) ||
	!Array.isArray(profile.sdImages) ||
profile.standingImages.length > 500 ||
profile.sdImages.length > 1000 ||
!isValidDesign(profile.design)

  ) {
	return false;
  }
  // 画像URL確認
  if (
	!profile.standingImages.every(isValidImageUrl) ||
	!profile.sdImages.every(isValidImageUrl)
  ) {
	return false;
  }
  // SNSリンク確認
  return profile.links.every((item: unknown) => {
	if (!item || typeof item !== "object") {
  	return false;
	}
	const link = item as Record<string, unknown>;
	return (
  	typeof link.id === "string" &&
  	link.id.length <= 100 &&
  	typeof link.title === "string" &&
  	link.title.length <= 200 &&
  	typeof link.comment === "string" &&
  	link.comment.length <= 1000 &&
  	typeof link.icon === "string" &&
  	link.icon.length <= 100 &&
  	typeof link.url === "string" &&
  	link.url.length <= 2000 &&
  	(
    	link.iconImage === undefined ||
    	link.iconImage === "" ||
    	isValidImageUrl(link.iconImage)
  	)
	);
  });
}
// ========================================
// 下書き読み込み
// ========================================
export async function GET(request: NextRequest) {
  if (!(await isAuthenticated(request))) {
	return NextResponse.json(
  	{ error: "認証が必要です" },
  	{ status: 401 }
	);
  }
  try {
	const { data, error } = await supabaseAdmin
  	.from("profiles")
  	.select("draft_data")
  	.eq("slug", PROFILE_SLUG)
  	.maybeSingle();
	if (error) {
  	throw error;
	}
	return NextResponse.json({
  	draft: data?.draft_data ?? null,
	});
  } catch (error) {
	console.error("下書き読み込みエラー", error);
	return NextResponse.json(
  	{ error: "読み込みに失敗しました" },
  	{ status: 500 }
	);
  }
}
// ========================================
// 下書き保存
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
	const contentLength = Number(
  	request.headers.get("content-length") ?? 0
	);
	if (contentLength > MAX_BODY_SIZE) {
  	return NextResponse.json(
    	{ error: "データが大きすぎます" },
    	{ status: 413 }
  	);
	}
	const raw = await request.text();
	if (raw.length > MAX_BODY_SIZE) {
  	return NextResponse.json(
    	{ error: "データが大きすぎます" },
    	{ status: 413 }
  	);
	}
	const body: unknown = JSON.parse(raw);
	if (!isProfileData(body)) {
  	return NextResponse.json(
    	{ error: "保存データの形式が正しくありません" },
    	{ status: 400 }
  	);
	}
	// 既存プロフィール確認
	const { data: existing, error: readError } =
  	await supabaseAdmin
    	.from("profiles")
    	.select("id")
    	.eq("slug", PROFILE_SLUG)
    	.maybeSingle();
	if (readError) {
  	throw readError;
	}
	const now = new Date().toISOString();
	if (existing) {
  	// 下書きのみ更新
  	const { error } = await supabaseAdmin
    	.from("profiles")
    	.update({
      	draft_data: body,
      	updated_at: now,
    	})
    	.eq("id", existing.id);
  	if (error) throw error;
	} else {
  	// 初回保存
  	const { error } = await supabaseAdmin
    	.from("profiles")
    	.insert({
      	slug: PROFILE_SLUG,
      	draft_data: body,
      	published_data: {},
      	updated_at: now,
    	});
  	if (error) throw error;
	}
	return NextResponse.json({
  	success: true,
  	message: "下書きを保存しました",
	});
  } catch (error) {
	console.error("下書き保存エラー", error);
	return NextResponse.json(
  	{ error: "保存に失敗しました" },
  	{ status: 500 }
	);
  }
}

