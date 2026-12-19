import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16 text-text">
      <h1>この画面はありません</h1>
      <p>
        旧デモの画面はアーカイブへ移しました。
        <br />
        いま開けるのは、
        <br />
        記録の時系列です。
      </p>
      <p>
        <Link className="text-link underline underline-offset-4" href="/">
          記録の画面へ戻る
        </Link>
      </p>
    </main>
  );
}
