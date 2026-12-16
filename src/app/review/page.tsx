"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getRecord, saveRecord } from "@/lib/storage";
import { FIELD_LABELS, type ConsultRecord } from "@/lib/types";

function Review() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const [rec, setRec] = useState<ConsultRecord | null | undefined>(undefined);

  useEffect(() => {
    setRec(getRecord(id) ?? null);
  }, [id]);

  if (rec === undefined) return <p>Жүктелуде…</p>;
  if (rec === null) {
    return (
      <p>
        Жазба табылмады. <Link href="/history" className="underline">Тарихқа өту</Link>
      </p>
    );
  }

  const set = (k: keyof ConsultRecord, v: string) => setRec({ ...rec, [k]: v });

  function confirm() {
    if (!rec) return;
    const confirmed = { ...rec, status: "confirmed" as const };
    saveRecord(confirmed);
    router.push(`/print?id=${rec.id}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Қабылдауды тексеру</h1>
        <span
          className={`rounded-full px-3 py-1 text-sm ${
            rec.status === "confirmed" ? "bg-[#2FBF8F] text-[#0F2A2E]" : "bg-amber-100 text-amber-800"
          }`}
        >
          {rec.status === "confirmed" ? "Расталған" : "Растауды күтуде"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="mb-2 font-semibold">Транскрипт</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{rec.transcript}</p>
        </section>

        <section className="space-y-3">
          {(Object.keys(FIELD_LABELS) as (keyof typeof FIELD_LABELS)[]).map((k) => (
            <label key={k} className="block rounded-xl bg-white p-3 shadow-sm">
              <span className="mb-1 block text-sm font-semibold">{FIELD_LABELS[k]}</span>
              <textarea
                value={rec[k]}
                onChange={(e) => set(k, e.target.value)}
                rows={k.startsWith("patient_memo") ? 6 : 3}
                className="w-full rounded-lg border border-[#0F2A2E]/15 p-2 text-sm focus:border-[#2FBF8F] focus:outline-none"
              />
            </label>
          ))}
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={confirm} className="rounded-xl bg-[#2FBF8F] px-5 py-3 font-semibold text-[#0F2A2E]">
          Растау
        </button>
        {rec.status === "confirmed" && (
          <Link href={`/print?id=${rec.id}`} className="rounded-xl border border-[#0F2A2E]/20 px-5 py-3 font-semibold">
            Басып шығару
          </Link>
        )}
      </div>
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<p>Жүктелуде…</p>}>
      <Review />
    </Suspense>
  );
}
