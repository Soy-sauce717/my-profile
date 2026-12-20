"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import {
  defaultProfileDesign,
  type ProfileDesign,
} from "@/lib/profile-design";
// ========================================
// 型定義
// ========================================
type ProfileLink = {
  id: string;
  title: string;
  comment: string;
  icon?: string;
  iconImage?: string;
  url: string;
};
type ProfileData = {
  name: string;
  description: string;
  links: ProfileLink[];
  standingImages: string[];
  sdImages: string[];
  design?: ProfileDesign;
};
// ========================================
// データ形式確認
// ========================================
function isProfileData(value: unknown): value is ProfileData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
	typeof data.name === "string" &&
	typeof data.description === "string" &&
	Array.isArray(data.links) &&
	Array.isArray(data.standingImages) &&
	Array.isArray(data.sdImages)
  );
}
// ========================================
// URL確認
// ========================================
function isSafeUrl(url: string): boolean {
  try {
	const parsed = new URL(url);
	return (
  	parsed.protocol === "https:" ||
  	parsed.protocol === "http:"
	);
  } catch {
	return false;
  }
}
// ========================================
// HEXカラーをRGBAに変換
// ========================================
function hexToRgba(
  hex: string,
  opacity: number
): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
}
// ========================================
// パネルの共通スタイル
// ========================================
function panelStyle(
  color: string,
  opacity: number,
  radius: number
): CSSProperties {
  return {
	backgroundColor: hexToRgba(color, opacity),
	borderRadius: `${radius}px`,
  };
}
// ========================================
// 無限ループ画像スライダー
// ========================================
function ImageGallery({
  title,
  images,
  visibleCount,
  imageType,
  style,
}: {
  title: string;
  images: string[];
  visibleCount: number;
  imageType: "standing" | "sd";
  style: CSSProperties;
}) {
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const pointerStartY = useRef<number | null>(null);
  const previous = () => {
	if (images.length <= 1) return;
	setIndex(
  	(current) =>
    	(current - 1 + images.length) % images.length
	);
  };
  const next = () => {
	if (images.length <= 1) return;
	setIndex(
  	(current) =>
    	(current + 1) % images.length
	);
  };
  const handlePointerDown = (
	event: PointerEvent<HTMLDivElement>
  ) => {
	if (images.length <= 1) return;
	pointerStartX.current = event.clientX;
	pointerStartY.current = event.clientY;
  };
  const handlePointerUp = (
	event: PointerEvent<HTMLDivElement>
  ) => {
	if (
  	pointerStartX.current === null ||
  	pointerStartY.current === null
	) {
  	return;
	}
	const distanceX =
  	pointerStartX.current - event.clientX;
	const distanceY =
  	pointerStartY.current - event.clientY;
	if (
  	Math.abs(distanceX) > 50 &&
  	Math.abs(distanceX) > Math.abs(distanceY)
	) {
  	if (distanceX > 0) {
    	next();
  	} else {
    	previous();
  	}
	}
	pointerStartX.current = null;
	pointerStartY.current = null;
  };
  const handlePointerCancel = () => {
	pointerStartX.current = null;
	pointerStartY.current = null;
  };
  const count = Math.min(
	visibleCount,
	images.length
  );
  const displayedImages = Array.from(
	{ length: count },
	(_, offset) => {
  	const imageIndex =
    	(index + offset) % images.length;
  	return {
    	src: images[imageIndex],
    	number: imageIndex + 1,
  	};
	}
  );
  const isStanding = imageType === "standing";
  return (
	<section
  	style={style}
  	className="p-5 shadow-md"
	>
  	<div className="mb-5 flex items-center gap-4">
    	<h2 className="text-xl font-bold">
      	{title}
    	</h2>
    	<span className="text-sm font-medium text-gray-500">
      	全{images.length}種
    	</span>
  	</div>
  	<div className="flex items-center gap-2">
    	<button
      	type="button"
      	onClick={previous}
      	disabled={images.length <= 1}
      	className="shrink-0 rounded-full bg-gray-200 px-3 py-2 disabled:opacity-30"
      	aria-label="前の画像"
    	>
      	❮
    	</button>
    	<div
      	className="flex min-w-0 flex-1 gap-2 select-none touch-pan-y cursor-grab active:cursor-grabbing"
      	onPointerDown={handlePointerDown}
      	onPointerUp={handlePointerUp}
      	onPointerCancel={handlePointerCancel}
      	onPointerLeave={handlePointerCancel}
    	>
      	{images.length > 0 ? (
        	displayedImages.map((image, position) => (
          	<div
            	key={`index-{position}`}
            	className={`
              	flex min-w-0 flex-1
              	items-center justify-center
              	overflow-hidden rounded-xl
              	bg-gray-100
              	${
                	isStanding
                  	? "aspect-[3/4] max-h-[520px]"
                  	: "aspect-square"
              	}
            	`}
          	>
            	<img
              	src={image.src}
              	alt={`${title} ${image.number}`}
              	draggable={false}
              	className="h-full w-full object-contain pointer-events-none"
            	/>
          	</div>
        	))
      	) : (
        	<div className="flex h-48 flex-1 items-center justify-center rounded-xl bg-gray-100 p-3">
          	画像はまだ登録されていません
        	</div>
      	)}
    	</div>
    	<button
      	type="button"
      	onClick={next}
      	disabled={images.length <= 1}
      	className="shrink-0 rounded-full bg-gray-200 px-3 py-2 disabled:opacity-30"
      	aria-label="次の画像"
    	>
      	❯
    	</button>
  	</div>
	</section>
  );
}
// ========================================
// メインページ
// ========================================
export default function Home() {
  const [profile, setProfile] =
	useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
	const loadProfile = async () => {
  	try {
    	const response = await fetch("/api/profile", {
      	cache: "no-store",
    	});
    	if (!response.ok) {
      	throw new Error("プロフィール取得失敗");
    	}
    	const data: unknown = await response.json();
    	if (!isProfileData(data)) {
      	throw new Error("データ形式エラー");
    	}
    	setProfile(data);
  	} catch (error) {
    	console.error(error);
    	setError("プロフィールを読み込めませんでした");
  	} finally {
    	setLoading(false);
  	}
	};
	loadProfile();
  }, []);
  const shareProfile = async () => {
	const url = window.location.href;
	try {
  	if (navigator.share) {
    	await navigator.share({
      	title: profile?.name ?? "プロフィール",
      	url,
    	});
  	} else {
    	await navigator.clipboard.writeText(url);
    	setCopied(true);
    	setTimeout(() => {
      	setCopied(false);
    	}, 2000);
  	}
	} catch (error) {
  	if (
    	error instanceof Error &&
    	error.name !== "AbortError"
  	) {
    	console.error(error);
  	}
	}
  };
  if (loading) {
	return (
  	<main className="p-10 text-center">
    	読み込み中...
  	</main>
	);
  }
  if (!profile) {
	return (
  	<main className="p-10 text-center">
    	{error}
  	</main>
	);
  }
  // ========================================
  // デザイン設定
  // ========================================
  const design = {
	...defaultProfileDesign,
	...(profile.design ?? {}),
  };
  const pageStyle: CSSProperties = {
	backgroundColor: design.pageBackgroundColor,
	backgroundImage:
  	design.pageBackgroundImage &&
  	isSafeUrl(design.pageBackgroundImage)
    	? `url("${design.pageBackgroundImage}")`
    	: "none",
	backgroundSize: "cover",
	backgroundPosition: "center",
	backgroundAttachment: "fixed",
  };
  return (
	<main
  	style={pageStyle}
  	className="min-h-screen px-4 py-10 text-gray-800"
	>
  	<div className="mx-auto flex max-w-2xl flex-col gap-6">
    	{/* 名前・説明 */}
    	<section
      	style={panelStyle(
        	design.profileBackgroundColor,
        	design.profileOpacity,
        	design.borderRadius
      	)}
      	className="p-6 shadow-md"
    	>
      	<p className="mb-2 text-sm font-semibold text-purple-500">
        	PROFILE
      	</p>
      	<h1
        	style={{
          	color: design.nameColor,
          	fontSize: `${design.nameFontSize}px`,
        	}}
        	className="mb-4 break-words font-bold"
      	>
        	{profile.name}
      	</h1>
      	<p
        	style={{
          	color: design.descriptionColor,
          	fontSize: `${design.descriptionFontSize}px`,
        	}}
        	className="whitespace-pre-wrap break-words leading-7"
      	>
        	{profile.description}
      	</p>
    	</section>
    	{/* SNSリンク */}
    	<section
      	style={panelStyle(
        	design.linksBackgroundColor,
        	design.linksOpacity,
        	design.borderRadius
      	)}
      	className="p-5 shadow-md"
    	>
      	<h2 className="mb-4 text-xl font-bold">
        	LINKS
      	</h2>
      	<div className="flex flex-col gap-3">
        	{profile.links.map((link, index) => {
          	if (!isSafeUrl(link.url)) return null;
          	const iconImage =
            	typeof link.iconImage === "string"
              	? link.iconImage
              	: "";
          	return (
            	<a
              	key={link.id || index}
              	href={link.url}
              	target="_blank"
              	rel="noopener noreferrer"
              	style={{
                	color: design.linkTextColor,
                	fontSize: `${design.linkFontSize}px`,
              	}}
              	className="flex items-center gap-4 rounded-xl bg-white/70 p-4 transition hover:bg-white/90"
            	>
              	<div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm">
                	{(isSafeUrl(iconImage) ||
                  	iconImage.startsWith("/images/")) ? (
                  	<img
                    	src={iconImage}
                    	alt={`${link.title}のアイコン`}
                    	className="h-full w-full object-contain"
                  	/>
                	) : (
                  	<span className="text-xs text-gray-400">
                    	No Image
                  	</span>
                	)}
              	</div>
              	<div className="min-w-0">
                	<p className="font-bold">
                  	{link.title}
                	</p>
                	<p className="break-words text-sm opacity-70">
                  	{link.comment}
                	</p>
              	</div>
              	<span className="ml-auto shrink-0">
                	↗
              	</span>
            	</a>
          	);
        	})}
      	</div>
    	</section>
    	{/* 立ち絵 */}
    	<ImageGallery
      	title="立ち絵一覧"
      	images={profile.standingImages}
      	visibleCount={1}
      	imageType="standing"
      	style={panelStyle(
        	design.standingBackgroundColor,
        	design.standingOpacity,
        	design.borderRadius
      	)}
    	/>
    	{/* SD */}
    	<ImageGallery
      	title="SD一覧"
      	images={profile.sdImages}
      	visibleCount={3}
      	imageType="sd"
      	style={panelStyle(
        	design.sdBackgroundColor,
        	design.sdOpacity,
        	design.borderRadius
      	)}
    	/>
  	</div>
  	{/* 共有ボタン */}
  	<button
    	type="button"
    	onClick={shareProfile}
    	style={{
      	backgroundColor: design.shareButtonColor,
      	color: design.shareButtonTextColor,
    	}}
    	className="fixed bottom-5 right-5 z-50 rounded-full px-5 py-4 font-bold shadow-lg"
  	>
    	{copied ? "コピーしました！" : "🔗 共有"}
  	</button>
	</main>
  );
}

