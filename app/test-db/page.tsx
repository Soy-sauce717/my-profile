"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function TestDBPage() {
  const [message, setMessage] = useState(
	"Supabaseに接続中..."
  );
  useEffect(() => {
	const testConnection = async () => {
  	const { error } = await supabase
    	.from("profiles")
    	.select("id")
    	.limit(1);
  	if (error) {
    	setMessage(
      	`接続エラー: ${error.message}`
    	);
  	} else {
    	setMessage(
      	"✅ Supabaseへの読み取りリクエストが成功しました！"
    	);
  	}
	};
	testConnection();
  }, []);
  return (
	<main className="min-h-screen bg-gray-100 p-10 text-gray-800">
  	<div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow">
    	<h1 className="mb-5 text-2xl font-bold">
      	Supabase接続テスト
    	</h1>
    	<p>{message}</p>
  	</div>
	</main>
  );
}

