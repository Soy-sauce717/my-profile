"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function LoginForm({
  secretPath,
}: {
  secretPath: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleLogin = async (
	event: React.FormEvent<HTMLFormElement>
  ) => {
	event.preventDefault();
	if (loading) return;
	setLoading(true);
	setError("");
	try {
  	const response = await fetch(
    	"/api/admin/login",
    	{
      	method: "POST",
      	headers: {
        	"Content-Type": "application/json",
      	},
      	credentials: "same-origin",
      	body: JSON.stringify({
        	secretPath,
        	password,
      	}),
    	}
  	);
  	const result = await response.json();
  	if (!response.ok) {
    	if (response.status === 429) {
      	setError(
        	"ログイン試行回数が上限に達しました。しばらく時間をおいてから再試行してください。"
      	);
    	} else if (response.status === 401) {
      	setError(
        	"パスワードが正しくありません。"
      	);
    	} else {
      	setError(
        	result.error ||
          	"ログイン処理に失敗しました。"
      	);
    	}
    	return;
  	}
  	setPassword("");
  	router.refresh();
	} catch {
  	setError("通信エラーが発生しました。");
	} finally {
  	setLoading(false);
	}
  };
  return (
	<main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 text-gray-800">
  	<div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
    	<div className="mb-6 text-center">
      	<div className="mb-3 text-4xl">
        	🔐
      	</div>
      	<h1 className="text-2xl font-bold">
        	管理者ログイン
      	</h1>
      	<p className="mt-2 text-sm text-gray-500">
        	管理者パスワードを入力してください
      	</p>
    	</div>
    	<form
      	onSubmit={handleLogin}
      	className="space-y-5"
    	>
      	<div>
        	<label
          	htmlFor="admin-password"
          	className="mb-2 block font-semibold"
        	>
          	パスワード
        	</label>
        	<input
          	id="admin-password"
          	type="password"
          	autoComplete="current-password"
          	value={password}
          	onChange={(event) =>
            	setPassword(event.target.value)
          	}
          	required
          	className="w-full rounded-xl border border-gray-300 p-4 outline-none focus:border-purple-500"
          	placeholder="パスワードを入力"
        	/>
      	</div>
      	{error && (
        	<p
          	role="alert"
          	className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        	>
          	{error}
        	</p>
      	)}
      	<button
        	type="submit"
        	disabled={loading}
        	className="w-full rounded-xl bg-purple-600 p-4 font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
      	>
        	{loading ? "認証中..." : "ログイン"}
      	</button>
    	</form>
  	</div>
	</main>
  );
}

