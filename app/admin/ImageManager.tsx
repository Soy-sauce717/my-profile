"use client";
import { useState } from "react";
type ImageManagerProps = {
  title: string;
  images: string[];
  onChange: (images: string[]) => void;
};
export default function ImageManager({
  title,
  images,
  onChange,
}: ImageManagerProps) {
  const [imageUrl, setImageUrl] = useState("");
  // 画像追加
  const addImage = () => {
	const url = imageUrl.trim();
	if (!url) return;
	if (
  	!url.startsWith("https://") &&
  	!url.startsWith("/images/")
	) {
  	alert("正しい画像URLを入力してください");
  	return;
	}
	onChange([...images, url]);
	setImageUrl("");
  };
  // 画像削除（登録一覧から外す）
  const removeImage = (index: number) => {
	if (!window.confirm("この画像を一覧から削除しますか？")) {
  	return;
	}
	onChange(images.filter((_, i) => i !== index));
  };
  // 並び替え
  const moveImage = (
	index: number,
	direction: number
  ) => {
	const target = index + direction;
	if (target < 0 || target >= images.length) return;
	const updated = [...images];
	[updated[index], updated[target]] = [
  	updated[target],
  	updated[index],
	];
	onChange(updated);
  };
  return (
	<section className="rounded-2xl bg-white p-6 shadow">
  	<h2 className="mb-4 text-xl font-bold">
    	{title}（全{images.length}種）
  	</h2>
  	{/* 登録画像一覧 */}
  	<div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
    	{images.map((url, index) => (
      	<div
        	key={`url-{index}`}
        	className="rounded-xl border border-gray-200 bg-gray-50 p-3"
      	>
        	<div className="flex h-40 items-center justify-center overflow-hidden rounded-lg bg-white">
          	<img
            	src={url}
            	alt={`${title} ${index + 1}`}
            	className="h-full w-full object-contain"
          	/>
        	</div>
        	<p className="mt-2 text-center text-sm">
          	{index + 1}枚目
        	</p>
        	<div className="mt-3 flex justify-center gap-2">
          	<button
            	type="button"
            	onClick={() => moveImage(index, -1)}
            	disabled={index === 0}
            	className="rounded bg-gray-200 px-3 py-2 disabled:opacity-30"
          	>
            	↑
          	</button>
          	<button
            	type="button"
            	onClick={() => moveImage(index, 1)}
            	disabled={index === images.length - 1}
            	className="rounded bg-gray-200 px-3 py-2 disabled:opacity-30"
          	>
            	↓
          	</button>
          	<button
            	type="button"
            	onClick={() => removeImage(index)}
            	className="rounded bg-red-100 px-3 py-2 text-red-600"
          	>
            	削除
          	</button>
        	</div>
      	</div>
    	))}
  	</div>
  	{images.length === 0 && (
    	<p className="rounded-xl bg-gray-50 p-5 text-center text-gray-500">
      	画像が登録されていません
    	</p>
  	)}
  	{/* URL追加 */}
  	<div className="mt-6">
    	<label className="mb-2 block font-semibold">
      	画像URLを追加
    	</label>
    	<input
      	type="url"
      	value={imageUrl}
      	onChange={(event) =>
        	setImageUrl(event.target.value)
      	}
      	placeholder="https://..."
      	className="w-full rounded-lg border border-gray-300 p-3"
    	/>
    	<button
      	type="button"
      	onClick={addImage}
      	className="mt-3 w-full rounded-xl bg-purple-600 p-3 font-bold text-white hover:bg-purple-700"
    	>
      	＋ 画像を追加
    	</button>
  	</div>
	</section>
  );
}

