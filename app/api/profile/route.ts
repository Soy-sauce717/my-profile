import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  defaultProfileDesign,
  type ProfileDesign,
} from "@/lib/profile-design";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type ProfileLink = {
  id: string;
  title: string;
  comment: string;
  icon?: string;
  iconImage?: string;
  url: string;
};
type PublishedProfile = {
  name: string;
  description: string;
  links: ProfileLink[];
  standingImages: string[];
  sdImages: string[];
  design?: ProfileDesign;
};

function isPublishedProfile(
  value: unknown
): value is PublishedProfile {
  if (!value || typeof value !== "object") {
	return false;
  }
  const data = value as Record<string, unknown>;
  return (
	typeof data.name === "string" &&
	typeof data.description === "string" &&
	Array.isArray(data.links)
  );
}
export async function GET() {
  try {
	const { data, error } = await supabaseAdmin
  	.from("profiles")
  	.select("published_data")
  	.eq("slug", "main")
  	.maybeSingle();
	if (error) {
  	throw error;
	}
	const published: unknown = data?.published_data;
	if (!isPublishedProfile(published)) {
  	return NextResponse.json(
    	{ error: "プロフィールはまだ公開されていません" },
    	{ status: 404 }
  	);
	}
	// 公開してよい項目だけを返す
	return NextResponse.json(
  {
    name: published.name,
    description: published.description,
    links: published.links,

    standingImages:
      Array.isArray(published.standingImages)
        ? published.standingImages
        : [],

    sdImages:
      Array.isArray(published.sdImages)
        ? published.sdImages
        : [],

    design: {
      ...defaultProfileDesign,
      ...(published.design ?? {}),
    },
  },

  	{
    	headers: {
      	"Cache-Control": "no-store",
    	},
  	}
	);
  } catch (error) {
	console.error("公開プロフィール取得エラー", error);
	return NextResponse.json(
  	{ error: "プロフィールの取得に失敗しました" },
  	{ status: 500 }
	);
  }
}

