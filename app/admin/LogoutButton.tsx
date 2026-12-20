"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const logout = async () => {
	setLoading(true);
	try {
  	const response = await fetch("/api/admin/logout", {
    	method: "POST",
    	credentials: "same-origin",
  	});
  	if (!response.ok) {
    	throw new Error("ログアウト失敗");
  	}
  	router.refresh();
	} catch {
  	alert("ログアウトに失敗しました");
	} finally {
  	setLoading(false);
	}
  };
  return (
	<button
  	type="button"
  	onClick={logout}
  	disabled={loading}
  	className="rounded-xl bg-red-500 px-5 py-3 font-bold text-white hover:bg-red-600 disabled:opacity-50"
	>
  	{loading ? "ログアウト中..." : "ログアウト"}
	</button>
  );
}

