"use client";
import type { ProfileDesign } from "@/lib/profile-design";
type Props = {
  design: ProfileDesign;
  onChange: (design: ProfileDesign) => void;
};
export default function DesignEditor({
  design,
  onChange,
}: Props) {
  // 設定変更
  const update = <K extends keyof ProfileDesign>(
	key: K,
	value: ProfileDesign[K]
  ) => {
	onChange({
  	...design,
  	[key]: value,
	});
  };
  // 色設定
  const ColorField = ({
	label,
	field,
  }: {
	label: string;
	field: keyof ProfileDesign;
  }) => (
	<label className="block">
  	<span className="mb-2 block font-semibold">
    	{label}
  	</span>
  	<input
    	type="color"
    	value={design[field] as string}
    	onChange={(e) =>
      	update(field, e.target.value)
    	}
    	className="h-12 w-full cursor-pointer rounded-lg border"
  	/>
	</label>
  );
  // 数値設定
  const NumberField = ({
	label,
	field,
	min,
	max,
	unit,
  }: {
	label: string;
	field: keyof ProfileDesign;
	min: number;
	max: number;
	unit: string;
  }) => (
	<label className="block">
  	<span className="mb-2 block font-semibold">
    	{label}
  	</span>
  	<div className="flex items-center gap-3">
    	<input
      	type="range"
      	min={min}
      	max={max}
      	value={design[field] as number}
      	onChange={(e) =>
        	update(field, Number(e.target.value))
      	}
      	className="w-full"
    	/>
    	<span className="w-16 text-right text-sm">
      	{design[field]}
      	{unit}
    	</span>
  	</div>
	</label>
  );
  return (
	<section className="rounded-2xl bg-white p-6 shadow">
  	<h2 className="mb-5 text-xl font-bold">
    	🎨 デザイン設定
  	</h2>
  	<div className="space-y-8">
    	{/* ページ背景 */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	ページ全体
      	</h3>
      	<ColorField
        	label="背景色"
        	field="pageBackgroundColor"
      	/>
      	<label className="block">
        	<span className="mb-2 block font-semibold">
          	背景画像URL
        	</span>
        	<input
          	type="text"
          	value={design.pageBackgroundImage}
          	onChange={(e) =>
            	update(
              	"pageBackgroundImage",
              	e.target.value
            	)
          	}
          	placeholder="https://..."
          	className="w-full rounded-lg border p-3"
        	/>
      	</label>
    	</div>
    	{/* 名前 */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	名前
      	</h3>
      	<ColorField
        	label="文字色"
        	field="nameColor"
      	/>
      	<NumberField
        	label="文字サイズ"
        	field="nameFontSize"
        	min={16}
        	max={64}
        	unit="px"
      	/>
    	</div>
    	{/* 説明文 */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	説明文
      	</h3>
      	<ColorField
        	label="文字色"
        	field="descriptionColor"
      	/>
      	<NumberField
        	label="文字サイズ"
        	field="descriptionFontSize"
        	min={12}
        	max={32}
        	unit="px"
      	/>
    	</div>
    	{/* パネル背景 */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	各パネルの背景
      	</h3>
      	{(
        	[
          	["profileBackgroundColor", "profileOpacity", "プロフィール欄"],
          	["linksBackgroundColor", "linksOpacity", "SNSリンク欄"],
          	["standingBackgroundColor", "standingOpacity", "立ち絵欄"],
          	["sdBackgroundColor", "sdOpacity", "SD欄"],
        	] as const
      	).map(([color, opacity, label]) => (
        	<div
          	key={color}
          	className="space-y-3 rounded-xl bg-gray-50 p-4"
        	>
          	<ColorField
            	label={`${label}の背景色`}
            	field={color}
          	/>
          	<NumberField
            	label={`${label}の透明度`}
            	field={opacity}
            	min={0}
            	max={100}
            	unit="%"
          	/>
        	</div>
      	))}
    	</div>
    	{/* SNS文字 */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	SNSリンク文字
      	</h3>
      	<ColorField
        	label="文字色"
        	field="linkTextColor"
      	/>
      	<NumberField
        	label="文字サイズ"
        	field="linkFontSize"
        	min={12}
        	max={32}
        	unit="px"
      	/>
    	</div>
    	{/* 角丸 */}
    	<NumberField
      	label="パネルの角丸"
      	field="borderRadius"
      	min={0}
      	max={40}
      	unit="px"
    	/>
    	{/* 共有ボタン */}
    	<div className="space-y-4">
      	<h3 className="border-b pb-2 font-bold">
        	共有ボタン
      	</h3>
      	<ColorField
        	label="背景色"
        	field="shareButtonColor"
      	/>
      	<ColorField
        	label="文字色"
        	field="shareButtonTextColor"
      	/>
    	</div>
  	</div>
	</section>
  );
}

