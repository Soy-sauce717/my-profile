"use client";
import { useEffect, useState } from "react";
import ImageUploader from "./ImageUploader";
import ImageManager from "./ImageManager";
import DesignEditor from "./DesignEditor";

import {
  defaultProfileDesign,
  type ProfileDesign,
} from "@/lib/profile-design";
import SlugEditor from "./SlugEditor";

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

const initialProfile: ProfileData = {
  name: "キャラクター名",
  description: "ここに自己紹介を入力します。",
  links: [],
  standingImages: [],
  sdImages: [],
  design: defaultProfileDesign,

};
function isProfileData(value: unknown): value is ProfileData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
	typeof data.name === "string" &&
	typeof data.description === "string" &&
	Array.isArray(data.links)
  );
}
export default function AdminEditor() {
  const [profile, setProfile] =
	useState<ProfileData>(initialProfile);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(true);
  const [message, setMessage] = useState("");
  // ========================================
  // 下書き読み込み
  // ========================================
  useEffect(() => {
    const loadDraft = async () => {
      try {
        const response = await fetch("/api/admin/draft", {
          cache: "no-store",
          credentials: "same-origin",
        });

        if (!response.ok) {
          throw new Error("下書きを読み込めませんでした");
        }

        const result = await response.json();

        if (isProfileData(result.draft)) {
          setProfile({
            ...result.draft,

            standingImages: Array.isArray(result.draft.standingImages)
              ? result.draft.standingImages
              : [],

            sdImages: Array.isArray(result.draft.sdImages)
              ? result.draft.sdImages
              : [],

            design: {
              ...defaultProfileDesign,
              ...(result.draft.design ?? {}),
            },
          });
        }
      } catch (error) {
        console.error(error);
        setMessage("❌ 下書きの読み込みに失敗しました");
      } finally {
        setLoaded(true);
      }
    };

    loadDraft();
  }, []);
  // ========================================
  // 編集
  // ========================================
  const updateProfile = (
	field: "name" | "description",
	value: string
  ) => {
	setProfile((previous) => ({
  	...previous,
  	[field]: value,
	}));
	setSaved(false);
  };
  const updateLink = (
	id: string,
	field: keyof ProfileLink,
	value: string
  ) => {
	setProfile((previous) => ({
  	...previous,
  	links: previous.links.map((link) =>
    	link.id === id
      	? { ...link, [field]: value }
      	: link
  	),
	}));
	setSaved(false);
  };
  const addLink = () => {
	setProfile((previous) => ({
  	...previous,
  	links: [
    	...previous.links,
    	{
      	id: crypto.randomUUID(),
      	title: "",
      	comment: "",
      	icon: "",
      	iconImage: "",
      	url: "",
    	},
  	],
	}));
	setSaved(false);
  };
  const removeLink = (id: string) => {
	setProfile((previous) => ({
  	...previous,
  	links: previous.links.filter(
    	(link) => link.id !== id
  	),
	}));
	setSaved(false);
  };
  const moveLink = (
	index: number,
	direction: number
  ) => {
	const updated = [...profile.links];
	const target = index + direction;
	if (target < 0 || target >= updated.length) return;
	[updated[index], updated[target]] = [
  	updated[target],
  	updated[index],
	];
	setProfile((previous) => ({
  	...previous,
  	links: updated,
	}));
	setSaved(false);
  };
  const updateImages = (
	field: "standingImages" | "sdImages",
	images: string[]
  ) => {
	setProfile((previous) => ({
  	...previous,
  	[field]: images,
	}));
	setSaved(false);
  };
    // ========================================
  // デザイン変更
  // ========================================

  const updateDesign = (design: ProfileDesign) => {
    setProfile((previous) => ({
      ...previous,
      design,
    }));

    setSaved(false);
  };
  // ========================================
  // アップロードした画像を反映
  // ========================================

  const handleImageUploaded = (
    folder: "standing" | "sd" | "icons" | "background",
    url: string
  ) => {
    if (folder === "background") {
      setProfile((previous) => ({
        ...previous,
        design: {
          ...previous.design,
          pageBackgroundImage: url,
        },
      }));

      setSaved(false);
    }
  };

  // ========================================
  // 下書き保存
  // ========================================
  const saveDraft = async () => {
	setSaving(true);
	setSaved(false);
	setMessage("");
	try {
  	const response = await fetch("/api/admin/draft", {
    	method: "POST",
    	headers: {
      	"Content-Type": "application/json",
    	},
    	credentials: "same-origin",
    	body: JSON.stringify(profile),
  	});
  	const result = await response.json();
  	if (!response.ok) {
    	throw new Error(result.error || "保存に失敗しました");
  	}
  	setSaved(true);
  	setMessage("✅ 下書きを保存しました！");
	} catch (error) {
  	setMessage(
    	error instanceof Error
      	? `❌ ${error.message}`
      	: "❌ 保存に失敗しました"
  	);
	} finally {
  	setSaving(false);
	}
  };
  // ========================================
  // 公開
  // ========================================
  const publishProfile = async () => {
	if (!saved || publishing) return;
	if (!window.confirm("保存済みの内容を公開しますか？")) {
  	return;
	}
	setPublishing(true);
	setMessage("");
	try {
  	const response = await fetch("/api/admin/publish", {
    	method: "POST",
    	credentials: "same-origin",
  	});
  	const result = await response.json();
  	if (!response.ok) {
    	throw new Error(result.error || "公開に失敗しました");
  	}
  	setMessage("✅ プロフィールを公開しました！");
	} catch (error) {
  	setMessage(
    	error instanceof Error
      	? `❌ ${error.message}`
      	: "❌ 公開に失敗しました"
  	);
	} finally {
  	setPublishing(false);
	}
  };
  if (!loaded) {
	return <main className="p-10">読み込み中...</main>;
  }
  return (
	<main className="min-h-screen bg-gray-100 px-4 py-10 text-gray-800">
  	<div className="mx-auto max-w-3xl space-y-6">
    	<header>
      	<h1 className="text-3xl font-bold">
        	プロフィール管理
      	</h1>
      	<p className="mt-2 text-sm text-gray-500">
        	{saved ? "● 保存済み" : "● 未保存の変更あり"}
      	</p>
    	</header>
    	{/* 基本情報 */}
    	<section className="rounded-2xl bg-white p-6 shadow">
      	<h2 className="mb-5 text-xl font-bold">
        	📝 基本情報
      	</h2>
      	<label className="mb-4 block">
        	<span className="mb-2 block">名前</span>
        	<input
          	value={profile.name}
          	onChange={(e) =>
            	updateProfile("name", e.target.value)
          	}
          	className="w-full rounded-lg border p-3"
        	/>
      	</label>
      	<label className="block">
        	<span className="mb-2 block">説明・コメント</span>
        	<textarea
          	value={profile.description}
          	onChange={(e) =>
            	updateProfile("description", e.target.value)
          	}
          	rows={6}
          	className="w-full rounded-lg border p-3"
        	/>
      	</label>
    	</section>
    	{/* SNSリンク */}
    	<section className="rounded-2xl bg-white p-6 shadow">
      	<h2 className="mb-5 text-xl font-bold">
        	🔗 SNS・関連リンク
      	</h2>
      	<div className="space-y-5">
        	{profile.links.map((link, index) => (
          	<div
            	key={link.id}
            	className="rounded-xl border bg-gray-50 p-4"
          	>
            	<div className="mb-4 flex justify-between">
              	<strong>リンク {index + 1}</strong>
              	<div className="flex gap-2">
                	<button
                  	onClick={() => moveLink(index, -1)}
                  	disabled={index === 0}
                  	className="rounded bg-gray-200 px-3 py-2"
                	>
                  	↑
                	</button>
                	<button
                  	onClick={() => moveLink(index, 1)}
                  	disabled={index === profile.links.length - 1}
                  	className="rounded bg-gray-200 px-3 py-2"
                	>
                  	↓
                	</button>
                	<button
                  	onClick={() => removeLink(link.id)}
                  	className="rounded bg-red-100 px-3 py-2 text-red-600"
                	>
                  	削除
                	</button>
              	</div>
            	</div>
            	{(
              	[
                	["title", "リンク名"],
                	["comment", "コメント"],
                	["url", "URL"],
                	["iconImage", "アイコン画像URL"],
              	] as const
            	).map(([field, label]) => (
              	<label key={field} className="mb-3 block">
                	<span className="mb-1 block text-sm">
                  	{label}
                	</span>
                	<input
                  	value={link[field] ?? ""}
                  	onChange={(e) =>
                    	updateLink(link.id, field, e.target.value)
                  	}
                  	className="w-full rounded-lg border p-3"
                	/>
              	</label>
            	))}
            	{link.iconImage && (
              	<img
                	src={link.iconImage}
                	alt="アイコン"
                	className="h-16 w-16 rounded-lg object-contain"
              	/>
            	)}
          	</div>
        	))}
      	</div>
      	<button
        	onClick={addLink}
        	className="mt-5 w-full rounded-xl border-2 border-dashed border-purple-300 p-4 font-bold text-purple-600"
      	>
        	＋ リンクを追加
      	</button>
    	</section>
    	{/* アップロード */}
    	<ImageUploader onUploaded={handleImageUploaded} />
    	{/* 立ち絵 */}
    	<ImageManager
      	title="立ち絵"
      	images={profile.standingImages}
      	onChange={(images) =>
        	updateImages("standingImages", images)
      	}
    	/>
    	{/* SD */}
    	<ImageManager
      	title="SD"
      	images={profile.sdImages}
      	onChange={(images) =>
        	updateImages("sdImages", images)
      	}
    	/>

		{/* デザイン設定 */}
<DesignEditor
  design={profile.design}
  onChange={updateDesign}
/>

{/* 公開URL設定 */}
<SlugEditor />

    	{/* 下書き保存 */}
    	<section className="rounded-2xl bg-white p-6 shadow">
      	<h2 className="mb-3 text-xl font-bold">
        	💾 下書き保存
      	</h2>
      	<button
        	onClick={saveDraft}
        	disabled={saving}
        	className="w-full rounded-xl bg-purple-600 p-4 font-bold text-white disabled:opacity-40"
      	>
        	{saving ? "保存中..." : "下書きを保存"}
      	</button>
    	</section>
    	{/* 公開 */}
    	<section className="rounded-2xl bg-white p-6 shadow">
      	<h2 className="mb-3 text-xl font-bold">
        	🌐 プロフィール公開
      	</h2>
      	<button
        	onClick={publishProfile}
        	disabled={!saved || publishing || saving}
        	className="w-full rounded-xl bg-green-600 p-4 font-bold text-white disabled:opacity-40"
      	>
        	{publishing ? "公開中..." : "プロフィールを公開する"}
      	</button>
    	</section>
    	{message && (
      	<p className="rounded-xl bg-white p-4 text-center font-bold">
        	{message}
      	</p>
    	)}
  	</div>
	</main>
  );
}

