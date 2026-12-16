"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadRecords } from "@/lib/storage";
import type { ConsultRecord } from "@/lib/types";

export default function HistoryPage() {
  const [records, setRecords] = useState<ConsultRecord[] | null>(null);

  useEffect(() => {
    setRecords(loadRecords());
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Тарих</h1>
      {records === null ? (
        <p>Жүктелуде…</p>
      ) : records.length === 0 ? (
        <p>Әзірге жазба жоқ.</p>
      ) : (
        <ul className="space-y-3">
          {records.map((r) => (
            <li key={r.id}>
              <Link
                href={`/review?id=${r.id}`}
                className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#0F2A2E]/60">{new Date(r.createdAt).toLocaleString("kk-KZ")}</div>
                  <div className="truncate font-medium">{r.complaints.split(/[.\n]/)[0] || "—"}</div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                    r.status === "confirmed" ? "bg-[#2FBF8F] text-[#0F2A2E]" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {r.status === "confirmed" ? "Расталған" : "Күтуде"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
