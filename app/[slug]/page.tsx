import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import Home from "../page";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // URL形式を確認
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) {
	notFound();
  }
  // 設定済みの公開URLか確認
  const { data, error } = await supabaseAdmin
	.from("profiles")
	.select("id")
	.eq("public_slug", slug)
	.maybeSingle();
  if (error || !data) {
	notFound();
  }
  // 既存のプロフィール画面を表示
  return <Home />;
}

