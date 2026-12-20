"use client";
import { useEffect, useState } from "react";
export default function SlugEditor() {
  const [slug, setSlug] = useState("");
  const [savedSlug, setSavedSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  // ========================================
  // 現在のURL設定を取得
  // ========================================
  useEffect(() => {
	const loadSlug = async () => {
  	try {
    	const response = await fetch("/api/admin/slug", {
      	cache: "no-store",
      	credentials: "same-origin",
    	});
    	if (!response.ok) {
      	throw new Error("URL設定を取得できませんでした");
    	}
    	const result = await response.json();
    	setSlug(result.slug ?? "");
    	setSavedSlug(result.slug ?? "");
  	} catch (error) {
    	console.error(error);
    	setMessage("❌ URL設定の取得に失敗しました");
  	} finally {
    	setLoading(false);
  	}
	};
	loadSlug();
  }, []);
  // ========================================
  // URL保存
  // ========================================
  const saveSlug = async () => {
	if (saving) return;
	setSaving(true);
	setMessage("");
	try {
  	const response = await fetch("/api/admin/slug", {
    	method: "POST",
    	headers: {
      	"Content-Type": "application/json",
    	},
    	credentials: "same-origin",
    	body: JSON.stringify({
      	slug: slug.trim().toLowerCase(),
    	}),
  	});
  	const result = await response.json();
  	if (!response.ok) {
    	throw new Error(
      	result.error || "URL設定に失敗しました"
    	);
  	}
  	setSlug(result.slug);
  	setSavedSlug(result.slug);
  	setMessage("✅ 公開URLを保存しました！");
	} catch (error) {
  	setMessage(
    	error instanceof Error
      	? `❌ ${error.message}`
      	: "❌ URL設定に失敗しました"
  	);
	} finally {
  	setSaving(false);
	}
  };
  // ========================================
  // URLコピー
  // ========================================
  const copyUrl = async () => {
	if (!savedSlug) return;
	const url = `window.location.origin/{savedSlug}`;
	try {
  	await navigator.clipboard.writeText(url);
  	setMessage("✅ 公開URLをコピーしました！");
	} catch {
  	setMessage("❌ URLのコピーに失敗しました");
	}
  };
  if (loading) {
	return (
  	<section className="rounded-2xl bg-white p-6 shadow">
    	URL設定を読み込んでいます...
  	</section>
	);
  }
  return (
	<section className="rounded-2xl bg-white p-6 shadow">
  	<h2 className="mb-4 text-xl font-bold">
    	🔗 公開URL設定
  	</h2>
  	<p className="mb-5 text-sm text-gray-500">
    	公開プロフィールに使用するURLを設定します。
    	英小文字・数字・ハイフンが使用できます。
  	</p>
  	<label className="block">
    	<span className="mb-2 block font-semibold">
      	公開URLの文字列
    	</span>
    	<input
      	type="text"
      	value={slug}
      	onChange={(event) => {
        	setSlug(event.target.value.toLowerCase());
        	setMessage("");
      	}}
      	maxLength={30}
      	placeholder="例：masu"
      	className="w-full rounded-lg border border-gray-300 p-3"
    	/>
  	</label>
  	<p className="mt-3 break-all rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
    	{typeof window !== "undefined"
      	? `window.location.origin/{slug || "ここにURL"}`
      	: ""}
  	</p>
  	<button
    	type="button"
    	onClick={saveSlug}
    	disabled={saving}
    	className="mt-5 w-full rounded-xl bg-purple-600 p-4 font-bold text-white hover:bg-purple-700 disabled:opacity-40"
  	>
    	{saving ? "保存中..." : "公開URLを保存"}
  	</button>
  	{savedSlug && (
    	<div className="mt-5 flex flex-wrap gap-3">
      	<button
        	type="button"
        	onClick={copyUrl}
        	className="rounded-lg bg-gray-200 px-4 py-3 font-semibold"
      	>
        	URLをコピー
      	</button>
      	<a
        	href={`/${savedSlug}`}
        	target="_blank"
        	rel="noopener noreferrer"
        	className="rounded-lg bg-green-100 px-4 py-3 font-semibold text-green-700"
      	>
        	公開ページを開く ↗
      	</a>
    	</div>
  	)}
  	{message && (
    	<p role="status" className="mt-4 font-semibold">
      	{message}
    	</p>
  	)}
	</section>
  );
}

