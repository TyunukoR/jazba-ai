import Link from "next/link";

export default function Header() {
  return (
    <header className="no-print bg-[#0F2A2E] text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold">
          Jazba <span className="text-[#2FBF8F]">AI</span>
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/" className="hover:text-[#2FBF8F]">Жаңа қабылдау</Link>
          <Link href="/history" className="hover:text-[#2FBF8F]">Тарих</Link>
        </nav>
      </div>
    </header>
  );
}
