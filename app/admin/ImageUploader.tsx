"use client";
import { useState } from "react";
type ImageFolder =
  | "standing"
  | "sd"
  | "icons"
  | "background";
type Props = {
  onUploaded?: (
	folder: ImageFolder,
	url: string
  ) => void;
};
export default function ImageUploader({
  onUploaded,
}: Props) {
  const [folder, setFolder] =
	useState<ImageFolder>("standing");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");
  const uploadImage = async () => {
	if (!file || uploading) return;
	setUploading(true);
	setMessage("");
	try {
  	const formData = new FormData();
  	formData.append("file", file);
  	formData.append("folder", folder);
  	const response = await fetch(
    	"/api/admin/upload",
    	{
      	method: "POST",
      	credentials: "same-origin",
      	body: formData,
    	}
  	);
  	const result = await response.json();
  	if (!response.ok) {
    	throw new Error(
      	result.error || "アップロードに失敗しました"
    	);
  	}
  	setImageUrl(result.url);
  	setMessage("✅ 画像をアップロードしました！");
  	// 親の管理者ページへ画像URLを渡す
  	onUploaded?.(folder, result.url);
	} catch (error) {
  	console.error(error);
  	setMessage(
    	error instanceof Error
      	? `❌ ${error.message}`
      	: "❌ アップロードに失敗しました"
  	);
	} finally {
  	setUploading(false);
	}
  };
  return (
	<section className="rounded-2xl bg-white p-6 shadow">
  	<h2 className="mb-4 text-xl font-bold">
    	🖼️ 画像アップロード
  	</h2>
  	<p className="mb-5 text-sm text-gray-500">
    	画像を選択してSupabase Storageへ保存します。
  	</p>
  	<div className="space-y-5">
    	{/* 画像の種類 */}
    	<label className="block">
      	<span className="mb-2 block font-semibold">
        	画像の種類
      	</span>
      	<select
        	value={folder}
        	onChange={(event) => {
          	setFolder(event.target.value as ImageFolder);
          	setFile(null);
          	setImageUrl("");
          	setMessage("");
        	}}
        	className="w-full rounded-lg border border-gray-300 p-3"
      	>
        	<option value="standing">立ち絵</option>
        	<option value="sd">SD</option>
        	<option value="icons">SNSアイコン</option>
        	<option value="background">背景画像</option>
      	</select>
    	</label>
    	{/* ファイル選択 */}
    	<label className="block">
      	<span className="mb-2 block font-semibold">
        	画像ファイル
      	</span>
      	<input
        	type="file"
        	accept="image/png,image/jpeg,image/webp"
        	onChange={(event) => {
          	setFile(event.target.files?.[0] ?? null);
          	setImageUrl("");
          	setMessage("");
        	}}
        	className="w-full rounded-lg border border-gray-300 p-3"
      	/>
    	</label>
    	{/* アップロード */}
    	<button
      	type="button"
      	onClick={uploadImage}
      	disabled={!file || uploading}
      	className="w-full rounded-xl bg-purple-600 p-4 font-bold text-white hover:bg-purple-700 disabled:opacity-40"
    	>
      	{uploading
        	? "アップロード中..."
        	: "画像をアップロード"}
    	</button>
    	{/* 結果 */}
    	{message && (
      	<p role="status" className="font-semibold">
        	{message}
      	</p>
    	)}
    	{/* プレビュー */}
    	{imageUrl && (
      	<div className="rounded-xl bg-gray-100 p-4">
        	<p className="mb-3 font-semibold">
          	アップロードした画像
        	</p>
        	<img
          	src={imageUrl}
          	alt="アップロードした画像"
          	className="mx-auto max-h-80 max-w-full object-contain"
        	/>
        	<p className="mt-3 break-all text-xs text-gray-500">
          	{imageUrl}
        	</p>
      	</div>
    	)}
  	</div>
	</section>
  );
}

