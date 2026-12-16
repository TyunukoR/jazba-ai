import type { ConsultRecord } from "./types";

const KEY = "jazba_records_v1";

export function loadRecords(): ConsultRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ConsultRecord[]) : [];
  } catch {
    return [];
  }
}

export function getRecord(id: string): ConsultRecord | undefined {
  return loadRecords().find((r) => r.id === id);
}

export function saveRecord(rec: ConsultRecord) {
  const all = loadRecords().filter((r) => r.id !== rec.id);
  all.unshift(rec);
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
