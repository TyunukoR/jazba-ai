"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { demoRecord } from "@/lib/demo";
import { newId, saveRecord } from "@/lib/storage";
import { MAX_AUDIO_BYTES, MAX_RECORD_SECONDS, type ConsultRecord, type Fields } from "@/lib/types";

const btn =
  "rounded-xl px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

function fmt(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function Home() {
  const router = useRouter();
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stream = useRef<MediaStream | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
  }, []);

  async function send(blob: Blob, name: string) {
    if (blob.size === 0) return setError("Аудио бос. Қайта жазып көріңіз.");
    if (blob.size > MAX_AUDIO_BYTES) {
      return setError("Аудио файл тым үлкен (макс. 4 МБ). Қысқарақ жазба жасаңыз.");
    }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("audio", blob, name);
      const res = await fetch("/api/process", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        throw new Error(data?.error ?? "ЖИ сервисінде қате шықты. Қайталап көріңіз.");
      }
      const rec: ConsultRecord = {
        ...(data as Fields),
        id: newId(),
        createdAt: new Date().toISOString(),
        status: "draft",
      };
      saveRecord(rec);
      router.push(`/review?id=${rec.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Белгісіз қате.");
      setBusy(false);
    }
  }

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return setError("Браузер дыбыс жазуды қолдамайды. Аудио файл жүктеңіз.");
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const rec = new MediaRecorder(s, {
        ...(mime ? { mimeType: mime } : {}),
        audioBitsPerSecond: 32000,
      });
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        const type = rec.mimeType || "audio/webm";
        void send(new Blob(chunks.current, { type }), "consultation.webm");
      };
      recorder.current = rec;
      rec.start();
      setSeconds(0);
      setRecording(true);
      timer.current = setInterval(() => {
        setSeconds((v) => {
          if (v + 1 >= MAX_RECORD_SECONDS) stop();
          return v + 1;
        });
      }, 1000);
    } catch {
      setError("Микрофонға рұқсат жоқ. Браузер баптауларында микрофонға рұқсат беріңіз.");
    }
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
    setRecording(false);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) void send(f, f.name);
  }

  function demo() {
    const rec = demoRecord(newId());
    saveRecord(rec);
    router.push(`/review?id=${rec.id}`);
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-bold">Жаңа қабылдау</h1>

      <label className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
        <input
          type="checkbox"
          checked={consent}
          disabled={recording || busy}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-5 w-5 accent-[#2FBF8F]"
        />
        <span>Науқас жазуға келісім берді</span>
      </label>

      <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
        {recording ? (
          <>
            <div className="flex items-center gap-3 text-lg font-semibold">
              <span className="h-3 w-3 animate-pulse rounded-full bg-red-600" />
              <span className="text-red-600">Жазылуда</span>
              <span className="tabular-nums">
                {fmt(seconds)} / {fmt(MAX_RECORD_SECONDS)}
              </span>
            </div>
            <button onClick={stop} className={`${btn} w-full bg-[#0F2A2E] text-white`}>
              Тоқтату және өңдеу
            </button>
          </>
        ) : (
          <>
            <button
              onClick={start}
              disabled={!consent || busy}
              className={`${btn} w-full bg-[#2FBF8F] text-[#0F2A2E]`}
            >
              🎙 Жазуды бастау
            </button>
            <label
              className={`${btn} block w-full cursor-pointer border border-[#0F2A2E]/20 text-center ${
                !consent || busy ? "pointer-events-none opacity-40" : ""
              }`}
            >
              Аудио файл жүктеу (m4a, mp3, webm)
              <input type="file" accept="audio/*,.m4a,.mp3,.webm" className="hidden" onChange={onFile} />
            </label>
          </>
        )}
        {busy && <p className="text-center font-medium">Өңделуде… Бұл бір минутқа дейін созылуы мүмкін.</p>}
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>

      <button onClick={demo} disabled={busy || recording} className={`${btn} w-full border border-[#2FBF8F] text-[#0F2A2E]`}>
        Демо
      </button>
      <p className="text-center text-xs text-[#0F2A2E]/60">Аудио сақталмайды, тек өңделеді.</p>
    </div>
  );
}
