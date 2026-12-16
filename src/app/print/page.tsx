"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getRecord } from "@/lib/storage";
import { FIELD_LABELS, type ConsultRecord } from "@/lib/types";

function PrintView() {
  const id = useSearchParams().get("id") ?? "";
  const [rec, setRec] = useState<ConsultRecord | null | undefined>(undefined);
  const [lang, setLang] = useState<"kk" | "ru">("kk");

  useEffect(() => {
    setRec(getRecord(id) ?? null);
  }, [id]);

  if (rec === undefined) return <p>Жүктелуде…</p>;
  if (rec === null) return <p>Жазба табылмады.</p>;

  const sections = ["complaints", "anamnesis", "examination", "preliminary_conclusion", "recommendations"] as const;
  const memo = lang === "kk" ? rec.patient_memo_kk : rec.patient_memo_ru;

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center gap-3">
        <button onClick={() => window.print()} className="rounded-xl bg-[#2FBF8F] px-5 py-3 font-semibold text-[#0F2A2E]">
          Басып шығару
        </button>
        <div className="flex overflow-hidden rounded-xl border border-[#0F2A2E]/20">
          {(["kk", "ru"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-4 py-3 font-semibold ${lang === l ? "bg-[#0F2A2E] text-white" : "bg-white"}`}
            >
              {l === "kk" ? "ҚАЗ" : "РУС"}
            </button>
          ))}
        </div>
        <Link href={`/review?id=${rec.id}`} className="underline">Артқа</Link>
      </div>

      <article className="space-y-4 rounded-xl bg-white p-5 shadow-sm print:shadow-none">
        <h1 className="text-xl font-bold">Қабылдау жазбасы</h1>
        <p className="text-sm">
          {new Date(rec.createdAt).toLocaleString("kk-KZ")}
          {rec.patientName ? ` · ${rec.patientName}` : ""}
        </p>
        {sections.map((k) => (
          <section key={k}>
            <h2 className="font-semibold">{FIELD_LABELS[k]}</h2>
            <p className="whitespace-pre-wrap text-sm">{rec[k]}</p>
          </section>
        ))}
        <section className="border-t border-dashed border-[#0F2A2E]/40 pt-4" style={{ breakBefore: "auto" }}>
          <h2 className="font-semibold">{lang === "kk" ? "Науқасқа жадынама" : "Памятка пациенту"}</h2>
          <p className="whitespace-pre-wrap text-sm">{memo}</p>
        </section>
        <p className="pt-4 text-xs text-[#0F2A2E]/70">ЖИ тек ұсынады. Соңғы шешімді дәрігер қабылдайды.</p>
      </article>
    </div>
  );
}

export default function PrintPage() {
  return (
    <Suspense fallback={<p>Жүктелуде…</p>}>
      <PrintView />
    </Suspense>
  );
}
